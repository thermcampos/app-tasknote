package br.com.tasknoteapp.server.repository;

import br.com.tasknoteapp.server.entity.Note;
import br.com.tasknoteapp.server.entity.User;
import java.util.List;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.jdbc.Sql;

@RepositoryIntTest
@Sql(scripts = {"classpath:sql/NoteRecentRepositoryTest.sql"})
class NoteRecentRepositoryIntTest {

  private static final String USER_EMAIL = "recent@domain.com";

  @Autowired private NoteRepository noteRepository;

  @Autowired private UserRepository userRepository;

  @Test
  @DisplayName("Recent notes should be limited and ordered from newest to oldest")
  void findRecentByUserId_shouldLimitAndOrderByLastUpdateDesc() {
    List<Note> notes = noteRepository.findRecentByUserId(getUserId(), 10);

    Assertions.assertEquals(10, notes.size());
    Assertions.assertEquals("Recent note 12", notes.get(0).title());
    Assertions.assertEquals("Recent note 3", notes.get(9).title());
  }

  @Test
  @DisplayName("Recent notes should exclude archived notes and notes from other users")
  void findRecentByUserId_shouldExcludeArchivedAndOtherUsers() {
    List<String> titles =
        noteRepository.findRecentByUserId(getUserId(), 50).stream().map(Note::title).toList();

    Assertions.assertFalse(titles.contains("Archived newest note"));
    Assertions.assertFalse(titles.contains("Other user note"));
  }

  @Test
  @DisplayName("Recent notes without last update should come last")
  void findRecentByUserId_shouldPutNullLastUpdateLast() {
    List<Note> notes = noteRepository.findRecentByUserId(getUserId(), 50);

    Assertions.assertEquals(13, notes.size());
    Assertions.assertEquals("Legacy note without timestamp", notes.get(12).title());
  }

  private Long getUserId() {
    User user = userRepository.findByEmail(USER_EMAIL).orElseThrow();
    return user.getId();
  }
}
