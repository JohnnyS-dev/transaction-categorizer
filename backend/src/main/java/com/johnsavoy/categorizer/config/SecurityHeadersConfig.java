package com.johnsavoy.categorizer.config;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Adds security-relevant HTTP response headers to every request.
 *
 * These headers are lightweight but meaningfully reduce attack surface:
 *   - X-Content-Type-Options: prevents MIME-type sniffing (blocks content injection)
 *   - X-Frame-Options: prevents this API being embedded in an iframe (clickjacking)
 *   - Referrer-Policy: stops the browser leaking the URL in Referer headers
 *
 * For production, also consider adding:
 *   - Strict-Transport-Security (HSTS) — requires HTTPS to be configured first
 *   - Content-Security-Policy — more relevant on the frontend than an API
 */
@Component
public class SecurityHeadersConfig implements Filter {

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletResponse httpResponse = (HttpServletResponse) response;

        httpResponse.setHeader("X-Content-Type-Options", "nosniff");
        httpResponse.setHeader("X-Frame-Options", "DENY");
        httpResponse.setHeader("Referrer-Policy", "no-referrer");

        chain.doFilter(request, response);
    }
}
