
package it.hobbies.collection_service.services;

import it.hobbies.collection_service.model.Book;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class BookService {

    private final Map<Long, Book> books = new LinkedHashMap<>();

    public BookService() {
        initializeBooks();
    }

    public List<Book> getAllBooks() {
        return new ArrayList<>(books.values());
    }

    public Optional<Book> updateBookStatus(Long id, String status) {

        if (!status.equals("possessed") && !status.equals("missing")) {
            return Optional.empty();
        }

        Book book = books.get(id);

        if (book == null) {
            return Optional.empty();
        }

        book.setStatus(status);

        return Optional.of(book);
    }

    private void initializeBooks() {

        add(1, "Il pupazzo parlante", 1, "Serie originale",
                "possessed", "#563c8d");

        add(2, "La casa della morte", 2, "Serie originale",
                "missing", "#315b62");

        add(3, "Un barattolo mostruoso", 3, "Serie originale",
                "possessed", "#8b493e");

        add(4, "Il fantasma della porta accanto", 4, "Serie originale",
                "missing", "#3e527d");

        add(5, "Il campeggio degli orrori", 1, "Super Brividi",
                "possessed", "#6c4930");

        add(6, "La notte dei mostri", 2, "Super Brividi",
                "missing", "#65436f");

        add(7, "Benvenuti a Horrorland", 1, "Horrorland",
                "possessed", "#8b303b");

        add(8, "Il parco degli orrori", 2, "Horrorland",
                "missing", "#465b35");

        add(9, "Storie da brivido", 1, "Presenta",
                "missing", "#424b66");
    }

    private void add(
            long id,
            String title,
            int number,
            String series,
            String status,
            String color
    ) {
        books.put(id, new Book(
                id,
                title,
                number,
                series,
                status,
                color
        ));
    }
}
