package com.cloudian.backend.modules.home;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cloudian.backend.modules.home.dto.HomeOverviewResponse;
import com.cloudian.backend.security.CustomUserDetails;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/home")
@RequiredArgsConstructor
public class HomeController {

    private final HomeOverviewService homeOverviewService;

    @GetMapping("/overview")
    public HomeOverviewResponse overview(@AuthenticationPrincipal CustomUserDetails principal) {
        return homeOverviewService.overview(principal.getUserId());
    }
}
