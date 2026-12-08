
package it.hobbies.collection_service.services;

import it.hobbies.collection_service.Repositories.BookRepository;
import it.hobbies.collection_service.model.Book;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BookService {

    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    @PostConstruct
    public void initializeBooks() {

        // Non reinseriamo i dati se esistono già.
        if (bookRepository.count() > 0) {
            return;
        }

        List<Book> books = List.of(
                new Book(1L, "Il pupazzo parlante", 1,
                        "Serie originale", "possessed", "#563c8d"),

                new Book(2L, "La casa della morte", 2,
                        "Serie originale", "missing", "#315b62"),

                new Book(3L, "Un barattolo mostruoso", 3,
                        "Serie originale", "possessed", "#8b493e"),

                new Book(4L, "Il fantasma della porta accanto", 4,
                        "Serie originale", "missing", "#3e527d"),

                new Book(5L, "Il campeggio degli orrori", 1,
                        "Super Brividi", "possessed", "#6c4930"),

                new Book(6L, "La notte dei mostri", 2,
                        "Super Brividi", "missing", "#65436f"),

                new Book(7L, "Benvenuti a Horrorland", 1,
                        "Horrorland", "possessed", "#8b303b"),

                new Book(8L, "Il parco degli orrori", 2,
                        "Horrorland", "missing", "#465b35"),

                new Book(9L, "Storie da brivido", 1,
                        "Presenta", "missing", "#424b66")
        );

        bookRepository.saveAll(books);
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
