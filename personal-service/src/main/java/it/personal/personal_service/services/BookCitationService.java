package it.personal.personal_service.services;

import it.personal.personal_service.model.BookQuote;
import it.personal.personal_service.model.ReadBook;
import it.personal.personal_service.repositories.BookCitationRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class BookCitationService {

    private final BookCitationRepository bookCitationRepository;

    public BookCitationService(BookCitationRepository bookCitationRepository) {
        this.bookCitationRepository = bookCitationRepository;
    }

    public List<ReadBook> getAllBooks() {
        return bookCitationRepository.findAll();
    }

    public ReadBook getBookById(String id) {
        return bookCitationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Libro non trovato"));
    }

    public ReadBook addBook(ReadBook book) {

        if (book.getQuotes() == null) {
            book.setQuotes(new ArrayList<>());
        }

        book.setId(null);

        return bookCitationRepository.save(book);
    }

    public ReadBook updateBook(String id, ReadBook updatedBook) {

        ReadBook existingBook = getBookById(id);

        existingBook.setTitle(updatedBook.getTitle());
        existingBook.setAuthor(updatedBook.getAuthor());
        existingBook.setCoverUrl(updatedBook.getCoverUrl());
        existingBook.setFinishedDate(updatedBook.getFinishedDate());
        existingBook.setCategory(updatedBook.getCategory());
        existingBook.setPages(updatedBook.getPages());
        existingBook.setPersonalNotes(updatedBook.getPersonalNotes());

        return bookCitationRepository.save(existingBook);
    }

    public void deleteBook(String id) {
        bookCitationRepository.deleteById(id);
    }

    public ReadBook addQuote(String bookId, BookQuote quote) {

        ReadBook book = getBookById(bookId);

        if (book.getQuotes() == null) {
            book.setQuotes(new ArrayList<>());
        }

        quote.setId(UUID.randomUUID().toString());

        book.getQuotes().add(quote);

        return bookCitationRepository.save(book);
    }

    public ReadBook updateQuote(String bookId, String quoteId, BookQuote updatedQuote) {

        ReadBook book = getBookById(bookId);

        BookQuote existingQuote = book.getQuotes().stream()
                .filter(quote -> quote.getId().equals(quoteId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Citazione non trovata"));

        existingQuote.setText(updatedQuote.getText());
        existingQuote.setPage(updatedQuote.getPage());
        existingQuote.setNote(updatedQuote.getNote());

        return bookCitationRepository.save(book);
    }

    public ReadBook deleteQuote(String bookId, String quoteId) {

        ReadBook book = getBookById(bookId);

        book.getQuotes().removeIf(quote -> quote.getId().equals(quoteId));

        return bookCitationRepository.save(book);
    }
}
