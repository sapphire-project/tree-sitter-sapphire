; Keywords
"def" @keyword.function
"defp" @keyword.function
"class" @keyword.type
"abstract" @keyword.type
"module" @keyword.type
"interface" @keyword.type
"if" @keyword.conditional
"elsif" @keyword.conditional
"else" @keyword.conditional
"while" @keyword.repeat
"match" @keyword
"return" @keyword.return
"break" @keyword
"next" @keyword
"raise" @keyword
"yield" @keyword
"begin" @keyword
"rescue" @keyword
"end" @keyword
"import" @keyword.import
"attr" @keyword
"include" @keyword
"print" @keyword

; Operators
"=" @operator
"==" @operator
"!=" @operator
"<" @operator
"<=" @operator
">" @operator
">=" @operator
"+" @operator
"-" @operator
"*" @operator
"/" @operator
"%" @operator
"&&" @operator.logical
"||" @operator.logical
"!" @operator
"&." @operator
"." @punctuation.delimiter
".." @operator
"->" @punctuation.delimiter
"=>" @punctuation.delimiter

; Punctuation
"(" @punctuation.bracket
")" @punctuation.bracket
"[" @punctuation.bracket
"]" @punctuation.bracket
"{" @punctuation.bracket
"}" @punctuation.bracket
"," @punctuation.delimiter
":" @punctuation.delimiter
"|" @punctuation.delimiter

; Comments
(comment) @comment

; Literals
(integer) @number
(float) @number.float
(string) @string
(interpolation
  "#{" @punctuation.special
  "}" @punctuation.special) @embedded
(boolean) @boolean
(nil) @constant.builtin

; Built-in values
(self) @variable.builtin
(super) @variable.builtin

; Definitions
(def_statement name: (identifier) @function)
(def_statement name: (method_name) @function)
(class_declaration name: (constant) @type)
(module_declaration name: (constant) @type)
(interface_declaration name: (constant) @type)
(attr_declaration name: (identifier) @property)
(typed_param name: (identifier) @variable.parameter)
(block_params (identifier) @variable.parameter)

; Calls
(call_expression method: (identifier) @function.call)
(call_expression method: (constant) @function.call)
(call_expression method: (method_name) @function.call)

; Types
(typed_param type: (_) @type)
(def_statement return_type: (_) @type)
(attr_declaration type: (_) @type)
(generic_type name: (constant) @type)

; Keyword arguments
(keyword_argument name: (identifier) @variable.parameter)

; Variables
(identifier) @variable
(constant) @type

; Imports
(import_statement path: (string) @string.special)
