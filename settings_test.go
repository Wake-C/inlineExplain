package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestChineseDefault(t *testing.T) {
	settings := defaultSettings()
	if settings.Language != "zh" || settings.Endpoint != "https://api.deepseek.com" || settings.Theme != "system" {
		t.Fatal("The first-run default must use Chinese, system theme, and the official DeepSeek endpoint")
	}
	if localeTag(settings.Language) != "zh-Hans" || localeTag("en") != "en" {
		t.Fatal("Native menu locale does not follow the app language")
	}
	desktop := &Desktop{}
	if desktop.trayMenu("zh").Items()[1].Label != "设置…" || desktop.trayMenu("en").Items()[1].Label != "Settings…" {
		t.Fatal("Native menu labels must follow the chosen language")
	}
	if desktop.trayMenu("zh").Items()[3].Label != "退出 憩页" || desktop.trayMenu("en").Items()[3].Label != "Quit Peekturn" {
		t.Fatal("Native quit label must use Peekturn branding")
	}
}

func TestSettingsPatchPreservesUneditedFields(t *testing.T) {
	language := "zh"
	current := Settings{Endpoint: "https://api.deepseek.com", Model: "deepseek-chat", Temperature: .3, Language: language, Theme: "dark", EnglishPrompt: "custom English", ChinesePrompt: "custom Chinese", Shortcut: "Alt+S"}
	temperature := 0.4
	updated := (SettingsPatch{Temperature: &temperature}).apply(current)
	if updated.Language != language || updated.Theme != "dark" || updated.EnglishPrompt != current.EnglishPrompt || updated.ChinesePrompt != current.ChinesePrompt || updated.Temperature != .4 {
		t.Fatal("A partial settings update replaced another preference")
	}
}

func TestLegacySettingsFallbackMigration(t *testing.T) {
	dir := t.TempDir()
	primary := filepath.Join(dir, "Peekturn", "settings.json")
	legacy := filepath.Join(dir, "InlineExplain", "settings.json")
	if err := os.MkdirAll(filepath.Dir(legacy), 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(legacy, []byte(`{"endpoint":"https://api.openai.com","model":"gpt-4.1-mini","language":"en","shortcut":"Alt+Shift+S"}`), 0600); err != nil {
		t.Fatal(err)
	}
	loaded, err := loadSettingsAt(primary, legacy)
	if err != nil {
		t.Fatalf("Legacy settings fallback failed: %v", err)
	}
	if loaded.Endpoint != "https://api.openai.com" || loaded.Model != "gpt-4.1-mini" || loaded.Language != "en" || loaded.Theme != "system" {
		t.Fatalf("Legacy settings were not preserved cleanly: %+v", loaded)
	}
	if err := os.MkdirAll(filepath.Dir(primary), 0700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(primary, []byte(`{"endpoint":"https://api.deepseek.com","model":"deepseek-chat","language":"zh","theme":"dark"}`), 0600); err != nil {
		t.Fatal(err)
	}
	loaded, err = loadSettingsAt(primary, legacy)
	if err != nil {
		t.Fatalf("Primary settings load failed: %v", err)
	}
	if loaded.Model != "deepseek-chat" || loaded.Theme != "dark" {
		t.Fatalf("Primary Peekturn settings must take precedence over legacy settings: %+v", loaded)
	}
}

func TestAutomaticPronunciationIsOffByDefaultAndCanBeTurnedOff(t *testing.T) {
	if defaultSettings().AutoPronounce {
		t.Fatal("Automatic word pronunciation must be off by default")
	}
	enabled := true
	if !(SettingsPatch{AutoPronounce: &enabled}).apply(defaultSettings()).AutoPronounce {
		t.Fatal("The automatic pronunciation preference could not be enabled")
	}
	disabled := false
	current := defaultSettings()
	current.AutoPronounce = true
	if (SettingsPatch{AutoPronounce: &disabled}).apply(current).AutoPronounce {
		t.Fatal("The automatic pronunciation preference could not be turned off")
	}
}

func TestProviderCredentialIdentity(t *testing.T) {
	for _, pair := range [][2]string{
		{"https://api.deepseek.com", "https://api-deepseek.com"},
		{"http://localhost:8080", "https://localhost:8080"},
		{"https://example.com:443", "https://example.com:8443"},
		{"https://i.example", "https://İ.example"},
	} {
		first, firstAccount := keyIdentity(pair[0])
		second, secondAccount := keyIdentity(pair[1])
		if first == second && firstAccount == secondAccount {
			t.Fatalf("Different provider origins share credentials: %s and %s", pair[0], pair[1])
		}
	}
	first, account := keyIdentity("https://API.DEEPSEEK.COM:443/v1")
	second, otherAccount := keyIdentity("https://api.deepseek.com")
	if first != second || account != otherAccount {
		t.Fatal("Equivalent origins must use the same credential")
	}
	if !strings.HasPrefix(first, "app.peekturn.desktop.provider.") {
		t.Fatalf("Canonical key identity must use app.peekturn.desktop.provider prefix: %s", first)
	}
	legacyService, legacyAccount := legacyKeyIdentity("https://api.deepseek.com")
	if !strings.HasPrefix(legacyService, "com.inlineexplain.desktop.provider.") || legacyAccount != account {
		t.Fatalf("Legacy key identity mismatch: %s / %s", legacyService, legacyAccount)
	}
	if strings.TrimPrefix(first, "app.peekturn.desktop.provider.") != strings.TrimPrefix(legacyService, "com.inlineexplain.desktop.provider.") {
		t.Fatal("Canonical and legacy key identities must hash the exact same origin")
	}
	first, account = keyIdentity("https://İ.example")
	second, otherAccount = keyIdentity("https://xn--i-9bb.example")
	if first != second || account != otherAccount {
		t.Fatal("Unicode hostnames must use the same IDNA origin as the HTTP client")
	}
}
