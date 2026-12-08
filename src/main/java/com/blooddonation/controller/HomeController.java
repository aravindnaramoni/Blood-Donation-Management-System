package com.blooddonation.controller;

import com.blooddonation.service.BloodInventoryService;
import com.blooddonation.service.DashboardService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class HomeController {

    private final DashboardService dashboardService;
    private final BloodInventoryService bloodInventoryService;

    public HomeController(DashboardService dashboardService,
                          BloodInventoryService bloodInventoryService) {
        this.dashboardService = dashboardService;
        this.bloodInventoryService = bloodInventoryService;
    }

    @GetMapping("/")
    public String landingPage(Model model) {
        model.addAttribute("stats", dashboardService.getSystemStats());
        model.addAttribute("inventoryList", bloodInventoryService.getAllInventory());
        return "index";
    }

    @PostMapping("/contact")
    public String submitContactInquiry(@RequestParam String name,
                                       @RequestParam String email,
                                       @RequestParam String message,
                                       RedirectAttributes redirectAttributes) {
        if (name.isBlank() || email.isBlank() || message.isBlank()) {
            redirectAttributes.addFlashAttribute("contactError", "Please complete all contact fields before sending.");
            return "redirect:/#contact";
        }
        redirectAttributes.addFlashAttribute("contactSuccess",
                "Thank you, " + name.trim() + ". Our blood bank coordination team has received your inquiry.");
        return "redirect:/#contact";
    }

    @GetMapping("/access-denied")
    public String accessDenied() {
        return "error/403";
    }
}
