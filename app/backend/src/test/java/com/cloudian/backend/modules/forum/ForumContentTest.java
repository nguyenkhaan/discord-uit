package com.cloudian.backend.modules.forum;

import static org.junit.jupiter.api.Assertions.*;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class ForumContentTest {
    private static final String MEDIA = UUID.randomUUID().toString();

    @Test
    void imageMustUseMediaIdAndCannotSupplyExternalSource() {
        String valid = "{\"type\":\"doc\",\"content\":[{\"type\":\"paragraph\",\"content\":[{\"type\":\"text\",\"text\":\"Hello\"}]},{\"type\":\"image\",\"attrs\":{\"mediaId\":\"" + MEDIA + "\",\"alt\":\"Figure\"}}]}";
        assertEquals("Hello", ForumContent.validate(valid));
        assertEquals(java.util.Set.of(UUID.fromString(MEDIA)), ForumContent.imageMediaIds(valid));
        assertThrows(RuntimeException.class, () -> ForumContent.validate(valid.replace("\"alt\":\"Figure\"", "\"src\":\"javascript:alert(1)\"")));
        assertThrows(RuntimeException.class, () -> ForumContent.validate(valid.replace(MEDIA, "invalid")));
    }

    @Test
    void coverPositionAllowsOnlyThreeAlignments() {
        String content = "{\"type\":\"doc\",\"attrs\":{\"coverPosition\":\"top\"},\"content\":[{\"type\":\"paragraph\",\"content\":[{\"type\":\"text\",\"text\":\"Hello\"}]}]}";
        assertEquals("Hello", ForumContent.validate(content));
        assertEquals("top", ForumContent.coverPosition(content));
        assertEquals("center", ForumContent.coverPosition("{\"type\":\"doc\",\"content\":[]}"));
        assertThrows(RuntimeException.class, () -> ForumContent.validate(content.replace("\"top\"", "\"outside\"")));
    }
}
