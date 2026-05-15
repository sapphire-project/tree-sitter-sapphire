# tree-sitter-sapphire

Tree-sitter grammar for **[Sapphire](https://github.com/sapphire-project/sapphire)** — `*.sapphire`, scope `source.sapphire`.

## Local setup

1. **Install the CLI** ([instructions](https://tree-sitter.github.io/tree-sitter/cli/install.html)) so `tree-sitter` is on your `PATH`.

2. **Clone this repo** and work from its root (`cd tree-sitter-sapphire`).

3. **Generate the parser** whenever you edit `grammar.js`:
   ```sh
   tree-sitter generate
   ```
   Refreshes `src/` (`parser.c`, `grammar.json`, `node-types.json`, …).

4. **Compile the shared library** (used by editors and CLI):
   ```sh
   tree-sitter build
   ```
   Produces a library next to `grammar.js` (e.g. `sapphire.so` on Linux; name varies by OS).

5. **Smoke-test** (still from repo root, or use `tree-sitter init-config` and set [parser directories](https://tree-sitter.github.io/tree-sitter/cli/install.html)):
   ```sh
   tree-sitter parse path/to/file.sapphire
   tree-sitter query queries/sapphire/highlights.scm path/to/file.sapphire
   ```

6. **Neovim** — see below.

**Playground:** `npm install && npm start` opens it; requires a successful native `tree-sitter` npm install. If that fails, the CLI (`generate`, `build`, `parse`, `query`) still works without Node.

## Neovim

Use a **recent Neovim** with `vim.treesitter.language.add` (e.g. 0.11+). One working layout is **lazy.nvim** + **`vim-sapphire`** + **local grammar** (no `:TSInstall sapphire`): after `lazy.setup`, extend `'runtimepath'`, register the built parser, then start Tree-sitter on `FileType`.

1. Build the parser (same as [**Local setup**](#local-setup) step 4). The artifact sits next to `grammar.js` (often `sapphire.so` on Linux).

2. **Filetype** — install [`vim-sapphire`](https://github.com/sapphire-project/vim-sapphire) (sets `filetype=sapphire`; this matches the Tree-sitter language name `sapphire`) or set `ft=sapphire` yourself.

3. **Queries + parser** — after `require("lazy").setup(...)` (or anywhere your config finishes mutating `'runtimepath'`), extend the repo path and register the compiled library:

   ```lua
   vim.opt.runtimepath:append("/path/to/tree-sitter-sapphire")
   vim.treesitter.language.add("sapphire", { path = "/path/to/tree-sitter-sapphire/sapphire.so" })
   ```

   Use the actual filename your `tree-sitter build` produces (adjust the second path segment if it is not `sapphire.so`).

4. **Highlighting / indent** — for each buffer, attach Tree-sitter if a parser exists. This mirrors a common **`FileType`** autocmd (with **`nvim-treesitter`** for indentation):

   ```lua
   vim.api.nvim_create_autocmd("FileType", {
     callback = function()
       if pcall(vim.treesitter.start) then
         vim.bo.indentexpr = "v:lua.require'nvim-treesitter'.indentexpr()"
       end
     end,
   })
   ```

   Omit the `indentexpr` assignment if you do not use **nvim-treesitter**.

5. Restart Neovim (or re-run `vim.treesitter.language.add`) after `tree-sitter build` changes the `.so`.

You can plug the paths from step 3 into `vim.fn.expand("~/src/tree-sitter-sapphire")` (or constants) instead of literals so it matches machines other than `/path/to`.

## License

MIT (see repo metadata).
