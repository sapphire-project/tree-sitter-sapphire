package tree_sitter_sapphire_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_sapphire "github.com/sapphire-project/sapphire/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_sapphire.Language())
	if language == nil {
		t.Errorf("Error loading Sapphire grammar")
	}
}
