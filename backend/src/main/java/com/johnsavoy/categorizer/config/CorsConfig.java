package com.johnsavoy.categorizer.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Restricts which origins can call the API.
 *
 * For local development, localhost:5173 (Vite default) is allowed.
 * For production, replace GITHUB_PAGES_ORIGIN with the actual GitHub Pages URL,
 * e.g. "https://johnsavoy.github.io".
 *
 * Never use allowedOrigins("*") in production — it allows any website to send
 * requests to the backend on behalf of a logged-in user (CSRF vector).
 */
@Configuration
public class CorsConfig {

    // Update this when the frontend is deployed to GitHub Pages
    private static final String GITHUB_PAGES_ORIGIN = "https://johnsavoy.github.io";

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOrigins(
                                "http://localhost:5173",  // Vite dev server
                                "http://localhost:3000",  // CRA dev server fallback
                                GITHUB_PAGES_ORIGIN
                        )
                        .allowedMethods("GET", "POST", "OPTIONS")
                        .allowedHeaders("*")
                        .maxAge(3600);
            }
        };
    }
}
