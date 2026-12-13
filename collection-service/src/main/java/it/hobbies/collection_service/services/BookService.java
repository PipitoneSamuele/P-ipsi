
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
}
