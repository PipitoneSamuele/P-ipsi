package it.hobbies.collection_service.services;

import it.hobbies.collection_service.Repositories.BookRepository;
import it.hobbies.collection_service.model.Book;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BookService {

    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    public Optional<Book> updateBookStatus(Long id, String status) {

        if (!"possessed".equals(status) && !"missing".equals(status)) {
            return Optional.empty();
        }

        Optional<Book> optionalBook = bookRepository.findById(id);

        if (optionalBook.isEmpty()) {
            return Optional.empty();
        }

        Book book = optionalBook.get();
        book.setStatus(status);

        return Optional.of(bookRepository.save(book));
    }

    public Book addBook(Book book) {

        if (book.getTitle() == null || book.getTitle().isBlank()) {
            throw new IllegalArgumentException("Il titolo è obbligatorio");
        }

        if (book.getNumber() <= 0) {
            throw new IllegalArgumentException("Il numero deve essere maggiore di zero");
        }

        if (book.getSeries() == null || book.getSeries().isBlank()) {
            throw new IllegalArgumentException("La serie è obbligatoria");
        }

        if (book.getColor() == null || book.getColor().isBlank()) {
            throw new IllegalArgumentException("Il colore è obbligatorio");
        }

        long nextId = bookRepository.findAll()
                .stream()
                .mapToLong(Book::getId)
                .max()
                .orElse(0L) + 1;

        book.setId(nextId);
        book.setStatus("missing");

        return bookRepository.save(book);
    }

    public boolean deleteBook(Long id) {

        if (!bookRepository.existsById(id)) {
            return false;
        }

        bookRepository.deleteById(id);
        return true;
    }
}