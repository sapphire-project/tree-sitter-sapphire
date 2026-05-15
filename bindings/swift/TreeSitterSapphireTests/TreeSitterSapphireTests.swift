import XCTest
import SwiftTreeSitter
import TreeSitterSapphire

final class TreeSitterSapphireTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_sapphire())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Sapphire grammar")
    }
}
