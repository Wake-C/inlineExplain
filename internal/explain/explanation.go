// Adapted from Peekturn, learning/ExplanationClient.kt, Apache-2.0.
// Adapted for desktop answer decoding and editable language prompts.
// See NOTICE for provenance and the retained license.
package explain

import (
	"bytes"
	"crypto/sha256"
	"embed"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"strings"
)

//go:embed prompts/*.txt
var prompts embed.FS

// SHA-256 digests of previously shipped, unmodified built-in prompts
// (after CRLF->LF normalization and strings.TrimSpace):
//   - v0.1.6 (b8234a5)
//   - v0.1.8–v0.2.1 (12e0684, pre-SP-7)
var legacyDefaultPromptHashes = map[string]map[string]bool{
	"en": {
		"912081e7760c54e646f7752aaa9cbf05ac3eceef35c2dfcf5a01da30d55ec54c": true,
		"697f7bc6f71801748ee8c5aa3b426849c62d253e1b5a6ff327ccffc6c90584e8": true,
	},
	"zh": {
		"dc2902fa41977467be2fd84cfef1ab7ee8d29c7eabd35dc912d4905936ce7782": true,
		"2fa4023ab797e97f777e94712860dc23c5db8a10e14bda59e00eecb0e45da799": true,
	},
}

func promptLanguage(language string) string {
	if language != "zh" {
		return "en"
	}
	return "zh"
}

func normalizePrompt(prompt string) string {
	return strings.TrimSpace(strings.ReplaceAll(prompt, "\r\n", "\n"))
}

func promptHash(prompt string) string {
	sum := sha256.Sum256([]byte(normalizePrompt(prompt)))
	return hex.EncodeToString(sum[:])
}

func DefaultPrompt(language string) string {
	data, _ := prompts.ReadFile("prompts/" + promptLanguage(language) + ".txt")
	return normalizePrompt(string(data))
}

func IsLegacyDefaultPrompt(language, prompt string) bool {
	if strings.TrimSpace(prompt) == "" {
		return false
	}
	return legacyDefaultPromptHashes[promptLanguage(language)][promptHash(prompt)]
}

func IsDefaultPrompt(language, prompt string) bool {
	normalized := normalizePrompt(prompt)
	return normalized != "" && normalized == DefaultPrompt(language)
}

// ResolvePrompt upgrades empty or unmodified legacy built-in prompts to the
// current SP-7 default while preserving user-customized prompts verbatim.
func ResolvePrompt(language, prompt string) string {
	if strings.TrimSpace(prompt) == "" || IsLegacyDefaultPrompt(language, prompt) {
		return DefaultPrompt(language)
	}
	return prompt
}

// StorablePrompt persists empty string for default or legacy-default prompts so
// future built-in prompt upgrades apply automatically without another migration.
func StorablePrompt(language, prompt string) string {
	if strings.TrimSpace(prompt) == "" || IsDefaultPrompt(language, prompt) || IsLegacyDefaultPrompt(language, prompt) {
		return ""
	}
	return prompt
}

type Example struct {
	Text        string `json:"text"`
	Translation string `json:"translation"`
}

type Explanation struct {
	Term         string    `json:"term"`
	PartOfSpeech string    `json:"partOfSpeech"`
	UKIPA        string    `json:"ukIpa"`
	USIPA        string    `json:"usIpa"`
	Meaning      string    `json:"meaning"`
	Context      string    `json:"context"`
	Examples     []Example `json:"examples"`
	Synonyms     string    `json:"synonyms"`
	Antonyms     string    `json:"antonyms"`
}

// Partial publishes only values whose JSON is complete, including escaped text.
// The standard decoder does the parsing; incomplete values remain hidden.
func Partial(data []byte) Explanation {
	decoder := json.NewDecoder(bytes.NewReader(data))
	if token, err := decoder.Token(); err != nil || token != json.Delim('{') {
		return Explanation{}
	}
	fields := make(map[string]json.RawMessage)
	for decoder.More() {
		token, err := decoder.Token()
		if err != nil {
			break
		}
		key, ok := token.(string)
		if !ok {
			break
		}
		var value json.RawMessage
		if decoder.Decode(&value) != nil {
			break
		}
		fields[key] = value
	}
	encoded, _ := json.Marshal(fields)
	var answer Explanation
	_ = json.Unmarshal(encoded, &answer)
	return answer
}

func Parse(data []byte, language string) (Explanation, error) {
	var answer Explanation
	decoder := json.NewDecoder(bytes.NewReader(data))
	decoder.DisallowUnknownFields()
	if decoder.Decode(&answer) != nil {
		return answer, errors.New("The model returned an incomplete explanation. Try again.")
	}
	if decoder.Decode(new(any)) != io.EOF {
		return answer, errors.New("The model returned extra text. Check your prompt and try again.")
	}
	var fields map[string]json.RawMessage
	_ = json.Unmarshal(data, &fields)
	if len(fields) != 9 {
		return answer, errors.New("The explanation is missing required fields. Check your prompt.")
	}
	for _, value := range fields {
		if bytes.Equal(value, []byte("null")) {
			return answer, errors.New("The model returned an empty explanation field. Try again.")
		}
	}
	if strings.TrimSpace(answer.Term) == "" || strings.TrimSpace(answer.PartOfSpeech) == "" || strings.TrimSpace(answer.Meaning) == "" || strings.TrimSpace(answer.Context) == "" || len(answer.Examples) < 1 || len(answer.Examples) > 2 {
		return answer, errors.New("The explanation is missing its meaning, context or examples. Try again.")
	}
	for _, e := range answer.Examples {
		if strings.TrimSpace(e.Text) == "" || (language == "zh" && strings.TrimSpace(e.Translation) == "") || (language != "zh" && e.Translation != "") {
			return answer, errors.New("The example language does not match your settings. Check your prompt.")
		}
	}
	for _, relation := range []string{answer.Synonyms, answer.Antonyms} {
		if len([]rune(relation)) > 160 || strings.ContainsAny(relation, "\r\n") {
			return answer, errors.New("Word relations must be short, single-line text. Check your prompt.")
		}
	}
	return answer, nil
}

func Schema() map[string]any {
	properties := map[string]any{}
	keys := []string{"term", "partOfSpeech", "ukIpa", "usIpa", "meaning", "context", "examples", "synonyms", "antonyms"}
	for _, key := range keys {
		properties[key] = map[string]any{"type": "string"}
	}
	properties["examples"] = map[string]any{"type": "array", "minItems": 1, "maxItems": 2, "items": map[string]any{
		"type": "object", "additionalProperties": false,
		"properties": map[string]any{"text": map[string]string{"type": "string"}, "translation": map[string]string{"type": "string"}},
		"required":   []string{"text", "translation"},
	}}
	return map[string]any{"type": "object", "additionalProperties": false, "properties": properties, "required": keys}
}
