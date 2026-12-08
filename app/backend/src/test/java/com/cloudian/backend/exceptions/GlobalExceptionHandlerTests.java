package com.cloudian.backend.exceptions;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.ResponseEntity;

class GlobalExceptionHandlerTests {

	private final GlobalExceptionHandler exceptionHandler = new GlobalExceptionHandler();

	@Test
	void hidesInternalExceptionDetailsFromTheClient() {
		ResponseEntity<ErrorResponse> response = exceptionHandler.handleUnexpectedException(
				new IllegalStateException("Internal diagnostic detail"));

		assertThat(response.getStatusCode().value()).isEqualTo(500);
		assertThat(response.getBody()).isNotNull();
		assertThat(response.getBody().message()).isEqualTo("An unexpected error occurred.");
	}

	@ParameterizedTest
	@ValueSource(ints = {400, 401, 403})
	void returnsTheApiExceptionStatusForTheFrontend(int status) {
		ResponseEntity<ErrorResponse> response = exceptionHandler.handleApiException(
				new ApiException(status, "Request cannot be processed."));
		ErrorResponse errorResponse = response.getBody();

		assertThat(response.getStatusCode().value()).isEqualTo(status);
		assertThat(errorResponse).isNotNull();
		assertThat(errorResponse.message()).isEqualTo("Request cannot be processed.");
		assertThat(errorResponse.status()).isEqualTo(status);
		assertThat(errorResponse.timestamp()).isNotNull();
	}

}
