
package it.hobbies.collection_service.controllers;

import it.hobbies.collection_service.model.Book;
import it.hobbies.collection_service.services.BookService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/books")
@CrossOrigin(origins = "http://localhost:4200")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping
    public ResponseEntity<List<Book>> getAllBooks() {
        return ResponseEntity.ok(bookService.getAllBooks());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Book> updateBookStatus(
            @PathVariable Long id,
            @RequestParam String status
    ) {
        return bookService.updateBookStatus(id, status)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
