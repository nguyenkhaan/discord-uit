package com.cloudian.backend.modules.forum;

import java.util.Set;
import java.util.UUID;
import java.util.HashSet;
import java.util.Map;

import org.springframework.http.HttpStatus;

import com.cloudian.backend.exceptions.ApiException;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Nội dung bài là JSON của trình soạn Tiptap: {"type":"doc","content":[...]}.
 * Kiểm tra node/mark được phép và lấy chữ thuần để làm đoạn trích.
 */
public final class ForumContent {

    public static final int MAX_JSON_LENGTH = 200_000;
    public static final int MAX_TEXT_LENGTH = 20_000;
    public static final int EXCERPT_LENGTH = 200;
    public static final int MAX_COMMENT_LENGTH = 5_000;

    private static final int MAX_DEPTH = 20;
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private static final Set<String> NODE_TYPES = Set.of(
            "doc", "paragraph", "text", "heading", "bulletList", "orderedList",
            "listItem", "blockquote", "codeBlock", "hardBreak", "horizontalRule", "image");
    private static final Set<String> MARK_TYPES = Set.of(
            "bold", "italic", "underline", "strike", "code", "link");
    private static final Set<String> BLOCK_TYPES = Set.of(
            "paragraph", "heading", "listItem", "blockquote", "codeBlock");

    private ForumContent() {
    }

    /** Kiểm tra nội dung khi đăng/sửa, trả về chữ thuần */
    public static String validate(String json) {
        if (json == null || json.isBlank() || json.length() > MAX_JSON_LENGTH) {
            throw invalid();
        }
        JsonNode root = parse(json);
        if (root == null || !"doc".equals(root.path("type").asString(""))) {
            throw invalid();
        }
        JsonNode coverPosition = root.path("attrs").path("coverPosition");
        if (!coverPosition.isMissingNode()
                && !Set.of("top", "center", "bottom").contains(coverPosition.asString(""))) {
            throw invalid();
        }
        validateNode(root, 0);

        String text = plainText(root).strip();
        if (text.isEmpty() || text.length() > MAX_TEXT_LENGTH) {
            throw invalid();
        }
        return text;
    }

    /** Đoạn trích chữ thuần; đọc được cả dữ liệu cũ dạng {"text": "..."} */
    public static String excerpt(String json) {
        JsonNode root;
        try {
            root = parse(json);
        } catch (ApiException exception) {
            return "";
        }
        if (root == null) {
            return "";
        }
        String text = root.has("type")
                ? plainText(root)
                : root.path("text").asString("");
        String collapsed = text.replaceAll("\\s+", " ").strip();
        return collapsed.length() > EXCERPT_LENGTH
                ? collapsed.substring(0, EXCERPT_LENGTH).stripTrailing() + "…"
                : collapsed;
    }

    public static String coverPosition(String json) {
        String position = parse(json).path("attrs").path("coverPosition").asString("center");
        return Set.of("top", "center", "bottom").contains(position) ? position : "center";
    }

    public static Set<UUID> imageMediaIds(String json) {
        Set<UUID> ids = new HashSet<>();
        collectImageIds(parse(json), ids);
        return ids;
    }

    public static String withImageUrls(String json, Map<UUID, String> urls) {
        JsonNode root = parse(json);
        fillImageUrls(root, urls);
        return root.toString();
    }

    private static void collectImageIds(JsonNode node, Set<UUID> ids) {
        if ("image".equals(node.path("type").asString(""))) {
            ids.add(UUID.fromString(node.path("attrs").path("mediaId").asString()));
        }
        for (JsonNode child : node.path("content")) collectImageIds(child, ids);
    }

    private static void fillImageUrls(JsonNode node, Map<UUID, String> urls) {
        if ("image".equals(node.path("type").asString("")) && node.path("attrs") instanceof ObjectNode attrs) {
            try {
                String url = urls.get(UUID.fromString(attrs.path("mediaId").asString()));
                if (url != null) attrs.put("src", url);
            } catch (IllegalArgumentException ignored) {
                // Dữ liệu cũ không hợp lệ không được cấp URL.
            }
        }
        for (JsonNode child : node.path("content")) fillImageUrls(child, urls);
    }

    /** Bình luận là chữ thuần; lưu thành doc Tiptap, mỗi dòng một đoạn */
    public static String commentDocument(String text) {
        String value = text == null ? "" : text.replace("\r\n", "\n").strip();
        if (value.isEmpty() || value.length() > MAX_COMMENT_LENGTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid comment content.");
        }
        ObjectNode doc = JSON.createObjectNode();
        doc.put("type", "doc");
        ArrayNode paragraphs = doc.putArray("content");
        for (String line : value.split("\n", -1)) {
            ObjectNode paragraph = paragraphs.addObject();
            paragraph.put("type", "paragraph");
            if (!line.isEmpty()) {
                paragraph.putArray("content").addObject().put("type", "text").put("text", line);
            }
        }
        return doc.toString();
    }

    /** Chữ thuần của bình luận, mỗi đoạn một dòng; đọc được cả dữ liệu cũ dạng {"text": "..."} */
    public static String commentText(String json) {
        try {
            JsonNode root = parse(json);
            if (root == null) {
                return "";
            }
            String text = root.has("type") ? plainText(root) : root.path("text").asString("");
            return text.stripTrailing();
        } catch (ApiException exception) {
            return "";
        }
    }

    private static void validateNode(JsonNode node, int depth) {
        if (depth > MAX_DEPTH || !node.isObject()) {
            throw invalid();
        }
        String type = node.path("type").asString("");
        if (!NODE_TYPES.contains(type)) {
            throw invalid();
        }
        if ("text".equals(type) && !node.path("text").isString()) {
            throw invalid();
        }
        if ("image".equals(type)) {
            JsonNode attrs = node.path("attrs");
            if (!attrs.isObject() || !attrs.path("mediaId").isString()
                    || !attrs.path("alt").isString() && !attrs.path("alt").isMissingNode()
                    || attrs.size() > (attrs.has("alt") ? 2 : 1)) {
                throw invalid();
            }
            try { UUID.fromString(attrs.path("mediaId").asString()); }
            catch (IllegalArgumentException exception) { throw invalid(); }
        }
        JsonNode marks = node.path("marks");
        if (!marks.isMissingNode()) {
            if (!marks.isArray()) {
                throw invalid();
            }
            for (JsonNode mark : marks) {
                validateMark(mark);
            }
        }
        JsonNode children = node.path("content");
        if (!children.isMissingNode()) {
            if (!children.isArray()) {
                throw invalid();
            }
            for (JsonNode child : children) {
                validateNode(child, depth + 1);
            }
        }
    }

    /** Link chỉ cho http, https, mailto để chặn javascript: */
    private static void validateMark(JsonNode mark) {
        String type = mark.path("type").asString("");
        if (!MARK_TYPES.contains(type)) {
            throw invalid();
        }
        if ("link".equals(type)) {
            String href = mark.path("attrs").path("href").asString("").strip().toLowerCase();
            if (!(href.startsWith("http://") || href.startsWith("https://") || href.startsWith("mailto:"))) {
                throw invalid();
            }
        }
    }

    private static String plainText(JsonNode root) {
        StringBuilder builder = new StringBuilder();
        appendText(root, builder, 0);
        return builder.toString();
    }

    private static void appendText(JsonNode node, StringBuilder builder, int depth) {
        if (depth > MAX_DEPTH) {
            return;
        }
        String type = node.path("type").asString("");
        if ("text".equals(type)) {
            builder.append(node.path("text").asString(""));
            return;
        }
        if ("hardBreak".equals(type)) {
            builder.append('\n');
            return;
        }
        for (JsonNode child : node.path("content")) {
            appendText(child, builder, depth + 1);
        }
        if (BLOCK_TYPES.contains(type)) {
            builder.append('\n');
        }
    }

    private static JsonNode parse(String json) {
        try {
            return JSON.readTree(json);
        } catch (JacksonException exception) {
            throw invalid();
        }
    }

    private static ApiException invalid() {
        return new ApiException(HttpStatus.BAD_REQUEST, "Invalid post content.");
    }
}
