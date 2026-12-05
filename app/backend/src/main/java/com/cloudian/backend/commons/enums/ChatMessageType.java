package com.cloudian.backend.commons.enums;

public enum ChatMessageType {
    USER,
    CALL_STARTED,
    CALL_ENDED;

    public boolean isSystem() {
        return this != USER;
    }
}
