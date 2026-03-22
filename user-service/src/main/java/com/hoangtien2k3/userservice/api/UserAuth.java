package com.hoangtien2k3.userservice.api;

import com.hoangtien2k3.userservice.model.dto.request.Login;
import com.hoangtien2k3.userservice.model.dto.request.SignUp;
import com.hoangtien2k3.userservice.model.dto.response.TokenValidationResponse;
import com.hoangtien2k3.userservice.model.dto.response.InformationMessage;
import com.hoangtien2k3.userservice.model.dto.response.JwtResponseMessage;
import com.hoangtien2k3.userservice.model.dto.response.ResponseMessage;
import com.hoangtien2k3.userservice.security.validate.AuthorityTokenUtil;
import com.hoangtien2k3.userservice.service.UserService;
import com.hoangtien2k3.userservice.security.validate.TokenValidate;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class UserAuth {

    private final UserService userService;
    private final TokenValidate tokenValidate;
    private final AuthorityTokenUtil authorityTokenUtil;

    @PostMapping({ "/signup", "/register" })
    public Mono<ResponseEntity<ResponseMessage>> register(@Valid @RequestBody SignUp signUp) {
        return userService.register(signUp)
                .map(user -> ResponseEntity.ok(new ResponseMessage("Create user: " + signUp.getUsername() + " successfully.")))
                .onErrorResume(error -> {
                    log.error("Signup failed for user {}: {}", signUp.getUsername(), error.getMessage(), error);
                    return Mono.just(ResponseEntity.badRequest()
                            .body(new ResponseMessage("Error occurred while creating the account: " + error.getMessage())));
                });
    }

    @PostMapping({ "/signin", "/login" })
    public Mono<ResponseEntity<JwtResponseMessage>> login(@Valid @RequestBody Login signInForm) {
        return userService.login(signInForm)
                .map(ResponseEntity::ok)
                .onErrorResume(error -> {
                    log.error("Login failed for user {}: {}", signInForm.getUsername(), error.getMessage(), error);
                    JwtResponseMessage errorjwtResponseMessage = new JwtResponseMessage(
                            null,
                            null,
                            new InformationMessage());
                    return Mono.just(new ResponseEntity<>(errorjwtResponseMessage, HttpStatus.INTERNAL_SERVER_ERROR));
                });
    }

    @PostMapping("/logout")
    @PreAuthorize("isAuthenticated() and hasAuthority('USER')")
    public Mono<ResponseEntity<String>> logout() {
        log.info("Logout endpoint called");
        return userService.logout()
                .then(Mono.just(new ResponseEntity<>("Logged out successfully.", HttpStatus.OK)))
                .onErrorResume(error -> {
                    log.error("Logout failed", error);
                    return Mono.just(new ResponseEntity<>("Logout failed.", HttpStatus.BAD_REQUEST));
                });
    }

    @GetMapping({ "/validateToken", "/validate-token" })
    public ResponseEntity<?> validateToken(@RequestHeader(name = "Authorization") String authorizationToken) {
        if (tokenValidate.validateToken(authorizationToken)) {
            return ResponseEntity.ok(new TokenValidationResponse("Valid token"));
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new TokenValidationResponse("Invalid token"));
        }
    }

    @GetMapping({ "/hasAuthority", "/authorization" })
    public ResponseEntity<?> getAuthority(@RequestHeader(name = "Authorization") String authorizationToken,
            @RequestParam String requiredRole) {
        List<String> authorities = authorityTokenUtil.checkPermission(authorizationToken);

        if (authorities.contains(requiredRole)) {
            return ResponseEntity.ok(new TokenValidationResponse("Role access api"));
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new TokenValidationResponse("Invalid token"));
        }
    }

}
