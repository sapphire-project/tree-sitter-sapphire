/**
 * @file Sapphire programming language grammar
 * @author Nithin Bekal <nithinbekal@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "sapphire",

  // Newlines are significant (statement terminators).
  // Comments are NOT in extras because `#` inside `#{}` would be misidentified.
  extras: $ => [/[ \t\r]/],

  word: $ => $.identifier,

  conflicts: $ => [],

  rules: {
    source_file: $ => repeat(choice($._statement, $._blank_line)),

    _blank_line: $ => choice(
      "\n",
      seq($.comment, "\n"),
    ),

    _statement: $ => choice(
      $.expression_statement,
      $.def_statement,
      $.class_declaration,
      $.module_declaration,
      $.interface_declaration,
      $.import_statement,
      $.begin_rescue,
    ),

    expression_statement: $ => seq(
      $._expression,
      optional($.comment),
      "\n",
    ),

    // ── Expressions ──────────────────────────────────────────────────────────

    _expression: $ => choice(
      $.assignment,
      $.binary_expression,
      $.unary_expression,
      $.if_expression,
      $.while_expression,
      $.match_expression,
      $.return_statement,
      $.break_statement,
      $.next_statement,
      $.raise_statement,
      $.yield_expression,
      $.print_statement,
      $._primary,
    ),

    _primary: $ => choice(
      $.call_expression,
      $.index_expression,
      $.integer,
      $.float,
      $.string,
      $.boolean,
      $.nil,
      $.self,
      $.super,
      $.identifier,
      $.constant,
      $.list,
      $.map,
      $.range,
      seq("(", $._expression, ")"),
    ),

    // ── Assignment ───────────────────────────────────────────────────────────

    assignment: $ => prec.right(1, seq(
      field("left", choice(
        seq($.identifier, optional(seq(":", $._type))),
        $.index_expression,
        $.call_expression,
      )),
      "=",
      field("right", $._expression),
    )),

    // ── Types ─────────────────────────────────────────────────────────────────

    _type: $ => choice(
      $.generic_type,
      $.nullable_type,
      $.constant,
      $.identifier,
    ),

    generic_type: $ => prec(1, seq(
      field("name", $.constant),
      "[",
      sep1($._type, ","),
      "]",
    )),

    nullable_type: $ => seq($._type, "?"),

    // ── Type parameters on definitions: `def f[T]` / `class Box[T]` ─────────

    type_params: $ => seq(
      "[",
      sep1($.constant, ","),
      "]",
    ),

    // ── Binary / Unary ──────────────────────────────────────────────────────

    binary_expression: $ => {
      const table = [
        [prec.left,  1,  "||"],
        [prec.left,  2,  "&&"],
        [prec.left,  3,  choice("==", "!=")],
        [prec.left,  4,  choice("<", "<=", ">", ">=")],
        [prec.left,  5,  choice("<<", ">>")],
        [prec.left,  6,  choice("|", "^", "&")],
        [prec.left,  7,  choice("+", "-")],
        [prec.left,  8,  choice("*", "/", "%")],
      ];
      return choice(...table.map(([assoc, level, op]) =>
        assoc(level, seq(
          field("left", $._expression),
          field("operator", op),
          field("right", $._expression),
        ))
      ));
    },

    unary_expression: $ => prec(9, choice(
      seq("!", $._primary),
      seq("-", $._primary),
      seq("~", $._primary),
    )),

    // ── Calls ────────────────────────────────────────────────────────────────

    call_expression: $ => prec.left(10, seq(
      optional(seq(
        field("receiver", $._primary),
        field("op", choice(".", "&.")),
      )),
      field("method", choice($.identifier, $.constant, $.method_name)),
      optional(field("args", $.argument_list)),
      optional(field("block", $.block)),
    )),

    argument_list: $ => seq(
      "(",
      optional(sep1($._argument, ",")),
      ")",
    ),

    _argument: $ => choice(
      $.keyword_argument,
      $._expression,
    ),

    keyword_argument: $ => seq(
      field("name", $.identifier),
      ":",
      field("value", $._expression),
    ),

    index_expression: $ => prec.left(10, seq(
      field("object", $._primary),
      "[",
      field("index", $._expression),
      "]",
    )),

    // ── print is a keyword statement in Sapphire ─────────────────────────────

    print_statement: $ => seq(
      "print",
      $._expression,
    ),

    // ── Blocks ───────────────────────────────────────────────────────────────

    block: $ => seq(
      "{",
      optional($.block_params),
      optional($._body_inner),
      "}",
    ),

    block_params: $ => seq(
      "|",
      sep1($.identifier, ","),
      "|",
    ),

    yield_expression: $ => seq(
      "yield",
      optional($.argument_list),
    ),

    // ── Control flow ─────────────────────────────────────────────────────────

    if_expression: $ => seq(
      "if",
      field("condition", $._expression),
      field("consequence", $.block_body),
      repeat($.elsif_clause),
      optional($.else_clause),
    ),

    elsif_clause: $ => seq(
      "elsif",
      field("condition", $._expression),
      field("consequence", $.block_body),
    ),

    else_clause: $ => seq(
      "else",
      field("body", $.block_body),
    ),

    // Braced body used by if/while/def/class/block.
    // Supports both multi-line and single-line forms.
    block_body: $ => seq(
      "{",
      optional($._body_inner),
      "}",
    ),

    // Non-empty inner body:
    //   1. One or more terminated statements (+ optional inline rescue)
    //   2. Zero or more statements then a trailing unterminated expression
    //   3. Just an inline rescue
    _body_inner: $ => choice(
      seq(
        repeat1(choice($._statement, $._blank_line)),
        optional($.inline_rescue),
      ),
      seq(
        repeat(choice($._statement, $._blank_line)),
        $._expression,
        optional($.comment),
        optional($.inline_rescue),
      ),
      $.inline_rescue,
    ),

    inline_rescue: $ => seq(
      repeat1($.rescue_clause),
      optional($.else_clause),
    ),

    while_expression: $ => seq(
      "while",
      field("condition", $._expression),
      field("body", $.block_body),
    ),

    match_expression: $ => seq(
      "match",
      field("value", $._expression),
      "{",
      repeat(choice($.match_arm, $._blank_line)),
      "}",
    ),

    match_arm: $ => seq(
      field("pattern", $._match_pattern),
      "=>",
      field("body", $._expression),
      "\n",
    ),

    _match_pattern: $ => choice(
      $.identifier,
      $.constant,
      $.integer,
      $.float,
      $.string,
      $.boolean,
      $.nil,
      "_",
    ),

    return_statement: $ => prec.right(seq(
      "return",
      optional(field("value", $._expression)),
      optional(seq("if", field("condition", $._expression))),
    )),

    break_statement: $ => prec.right(seq(
      "break",
      optional(field("value", $._expression)),
      optional(seq("if", field("condition", $._expression))),
    )),

    next_statement: $ => prec.right(seq(
      "next",
      optional(field("value", $._expression)),
      optional(seq("if", field("condition", $._expression))),
    )),

    raise_statement: $ => prec.right(seq(
      "raise",
      optional(field("value", $._expression)),
      optional(seq("if", field("condition", $._expression))),
    )),

    // ── Error handling ───────────────────────────────────────────────────────

    // begin/rescue/end uses bare (brace-less) clause bodies.
    begin_rescue: $ => seq(
      "begin",
      "\n",
      repeat(choice($._statement, $._blank_line)),
      repeat1($.rescue_clause),
      optional($.rescue_else_clause),
      "end",
      "\n",
    ),

    rescue_clause: $ => seq(
      "rescue",
      optional(field("variable", $.identifier)),
      "\n",
      repeat(choice($._statement, $._blank_line)),
    ),

    // else in begin/rescue/end uses bare body (no braces), unlike if/elsif/else
    rescue_else_clause: $ => seq(
      "else",
      "\n",
      repeat(choice($._statement, $._blank_line)),
    ),

    // ── Function / Method definitions ────────────────────────────────────────

    def_statement: $ => seq(
      choice("def", "defp"),
      field("name", choice($.identifier, $.method_name)),
      optional(field("type_params", $.type_params)),
      optional(field("params", $.param_list)),
      optional(seq("->", field("return_type", $._type))),
      field("body", $.block_body),
      "\n",
    ),

    param_list: $ => seq(
      "(",
      optional(sep1($._param, ",")),
      ")",
    ),

    _param: $ => choice(
      $.typed_param,
      $.identifier,
    ),

    typed_param: $ => seq(
      field("name", $.identifier),
      ":",
      field("type", $._type),
    ),

    method_name: $ => /[a-z_][a-zA-Z0-9_]*[?!]/,

    // ── Class / Module / Interface ───────────────────────────────────────────

    class_declaration: $ => seq(
      optional("abstract"),
      "class",
      field("name", $.constant),
      optional(field("type_params", $.type_params)),
      optional(seq("<", field("superclass", $.scoped_constant))),
      "{",
      repeat(choice($._class_member, $._blank_line)),
      "}",
      "\n",
    ),

    // Allows qualified names like `Animals.Animal` as superclass
    scoped_constant: $ => choice(
      $.constant,
      seq($.constant, ".", $.constant),
    ),

    _class_member: $ => choice(
      $.attr_declaration,
      $.def_statement,
      $.include_statement,
      $.class_declaration,
      $.module_declaration,
    ),

    attr_declaration: $ => seq(
      "attr",
      field("name", $.identifier),
      optional(choice(
        seq(":", field("type", $._type)),
        seq("=", field("default", $._expression)),
        seq(":", field("type", $._type), "=", field("default", $._expression)),
      )),
      optional($.comment),
      "\n",
    ),

    include_statement: $ => seq(
      "include",
      optional("("),
      field("module", $.constant),
      optional(")"),
      "\n",
    ),

    module_declaration: $ => seq(
      "module",
      field("name", $.constant),
      "{",
      repeat(choice($._class_member, $._blank_line)),
      "}",
      "\n",
    ),

    interface_declaration: $ => seq(
      "interface",
      field("name", $.constant),
      optional(field("type_params", $.type_params)),
      "{",
      repeat(choice($._interface_member, $._blank_line)),
      "}",
      "\n",
    ),

    _interface_member: $ => seq(
      "def",
      field("name", choice($.identifier, $.method_name)),
      optional(field("params", $.param_list)),
      optional(seq("->", field("return_type", $._type))),
      "\n",
    ),

    // ── Import ───────────────────────────────────────────────────────────────

    import_statement: $ => seq(
      "import",
      field("path", $.string),
      "\n",
    ),

    // ── Literals ─────────────────────────────────────────────────────────────

    integer: $ => /\d+/,

    float: $ => /\d+\.\d+/,

    boolean: $ => choice("true", "false"),

    nil: $ => "nil",

    self: $ => "self",

    super: $ => "super",

    // String interpolation uses token.immediate so `#{` is never mistaken for
    // a comment (which would otherwise win the longest-match race).
    string: $ => seq(
      '"',
      repeat(choice(
        token.immediate(/[^"\\#\n]+/),
        token.immediate(/\\./),
        $.interpolation,
        token.immediate("#"),
      )),
      '"',
    ),

    interpolation: $ => seq(
      token.immediate("#{"),
      $._expression,
      "}",
    ),

    list: $ => seq(
      "[",
      optional(sep1($._expression, ",")),
      "]",
    ),

    map: $ => seq(
      "{",
      optional(sep1($.map_entry, ",")),
      "}",
    ),

    map_entry: $ => seq(
      field("key", choice($.identifier, $._expression)),
      ":",
      field("value", $._expression),
    ),

    range: $ => seq(
      "(",
      field("begin", $._expression),
      "..",
      field("end", $._expression),
      ")",
    ),

    // ── Identifiers ──────────────────────────────────────────────────────────

    identifier: $ => /[a-z_][a-zA-Z0-9_]*/,

    constant: $ => /[A-Z][a-zA-Z0-9_]*/,

    comment: $ => /#[^\n]*/,
  },
});

/**
 * One or more items separated by sep.
 * @param {RuleOrLiteral} rule
 * @param {RuleOrLiteral} sep
 */
function sep1(rule, sep) {
  return seq(rule, repeat(seq(sep, rule)), optional(sep));
}
