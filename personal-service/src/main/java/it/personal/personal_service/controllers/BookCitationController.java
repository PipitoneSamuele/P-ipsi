package it.personal.personal_service.controllers;

import it.personal.personal_service.model.BookQuote;
import it.personal.personal_service.model.ReadBook;
import it.personal.personal_service.services.BookCitationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/books")
@CrossOrigin(origins = "http://localhost:4200")
public class BookCitationController {

    private final BookCitationService bookCitationService;

    public BookCitationController(BookCitationService bookCitationService) {
        this.bookCitationService = bookCitationService;
    }

    @GetMapping
    public List<ReadBook> getAllBooks() {
        return bookCitationService.getAllBooks();
    }

    @GetMapping("/{id}")
    public ReadBook getBookById(@PathVariable String id) {
        return bookCitationService.getBookById(id);
    }

    @PostMapping
    public ReadBook addBook(@RequestBody ReadBook book) {
        return bookCitationService.addBook(book);
    }

    @PutMapping("/{id}")
    public ReadBook updateBook(
            @PathVariable String id,
            @RequestBody ReadBook book) {
        return bookCitationService.updateBook(id, book);
    }

    @DeleteMapping("/{id}")
    public void deleteBook(@PathVariable String id) {
        bookCitationService.deleteBook(id);
    }

    @PostMapping("/{id}/quotes")
    public ReadBook addQuote(
            @PathVariable String id,
            @RequestBody BookQuote quote) {
        return bookCitationService.addQuote(id, quote);
    }

    @PutMapping("/{id}/quotes/{quoteId}")
    public ReadBook updateQuote(
            @PathVariable String id,
            @PathVariable String quoteId,
            @RequestBody BookQuote quote) {
        return bookCitationService.updateQuote(id, quoteId, quote);
    }

    @DeleteMapping("/{id}/quotes/{quoteId}")
    public ReadBook deleteQuote(
            @PathVariable String id,
            @PathVariable String quoteId) {
        return bookCitationService.deleteQuote(id, quoteId);
    }
}

