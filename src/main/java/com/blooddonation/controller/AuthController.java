package com.blooddonation.controller;

import com.blooddonation.dto.AdminSetupDto;
import com.blooddonation.dto.DonorRegistrationDto;
import com.blooddonation.dto.RecipientRegistrationDto;
import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.Gender;
import com.blooddonation.service.UserService;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/login")
    public String loginPage(Model model) {
        model.addAttribute("needsAdminSetup", !userService.hasAdminAccount());
        return "auth/login";
    }

    @GetMapping("/register")
    public String registerRedirect() {
        return "redirect:/register/donor";
    }

    @GetMapping("/register/donor")
    public String showDonorRegistrationForm(Model model) {
        if (!model.containsAttribute("donorDto")) {
            model.addAttribute("donorDto", new DonorRegistrationDto());
        }
        model.addAttribute("bloodGroups", BloodGroup.values());
        model.addAttribute("genders", Gender.values());
        return "auth/register-donor";
    }

    @PostMapping("/register/donor")
    public String registerDonor(@Valid @ModelAttribute("donorDto") DonorRegistrationDto donorDto,
                                BindingResult bindingResult,
                                Model model,
                                RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            model.addAttribute("bloodGroups", BloodGroup.values());
            model.addAttribute("genders", Gender.values());
            return "auth/register-donor";
        }
        try {
            userService.registerDonor(donorDto);
            redirectAttributes.addFlashAttribute("successMessage",
                    "Donor account created successfully. Please sign in to access your donor portal.");
            return "redirect:/login";
        } catch (IllegalArgumentException ex) {
            model.addAttribute("errorMessage", ex.getMessage());
            model.addAttribute("bloodGroups", BloodGroup.values());
            model.addAttribute("genders", Gender.values());
            return "auth/register-donor";
        }
    }

    @GetMapping("/register/recipient")
    public String showRecipientRegistrationForm(Model model) {
        if (!model.containsAttribute("recipientDto")) {
            model.addAttribute("recipientDto", new RecipientRegistrationDto());
        }
        return "auth/register-recipient";
    }

    @PostMapping("/register/recipient")
    public String registerRecipient(@Valid @ModelAttribute("recipientDto") RecipientRegistrationDto recipientDto,
                                    BindingResult bindingResult,
                                    Model model,
                                    RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            return "auth/register-recipient";
        }
        try {
            userService.registerRecipient(recipientDto);
            redirectAttributes.addFlashAttribute("successMessage",
                    "Recipient account created successfully. Please sign in to search donors and request blood.");
            return "redirect:/login";
        } catch (IllegalArgumentException ex) {
            model.addAttribute("errorMessage", ex.getMessage());
            return "auth/register-recipient";
        }
    }

    @GetMapping("/setup/admin")
    public String showAdminSetup(Model model, RedirectAttributes redirectAttributes) {
        if (userService.hasAdminAccount()) {
            redirectAttributes.addFlashAttribute("errorMessage",
                    "Administrator account is already configured. Public admin registration is disabled.");
            return "redirect:/login";
        }
        if (!model.containsAttribute("adminDto")) {
            model.addAttribute("adminDto", new AdminSetupDto());
        }
        return "auth/admin-setup";
    }

    @PostMapping("/setup/admin")
    public String completeAdminSetup(@Valid @ModelAttribute("adminDto") AdminSetupDto adminDto,
                                     BindingResult bindingResult,
                                     Model model,
                                     RedirectAttributes redirectAttributes) {
        if (userService.hasAdminAccount()) {
            redirectAttributes.addFlashAttribute("errorMessage",
                    "Administrator account is already configured.");
            return "redirect:/login";
        }
        if (bindingResult.hasErrors()) {
            return "auth/admin-setup";
        }
        try {
            userService.bootstrapInitialAdmin(adminDto);
            redirectAttributes.addFlashAttribute("successMessage",
                    "Initial administrator account created. Please sign in.");
            return "redirect:/login";
        } catch (IllegalArgumentException | IllegalStateException ex) {
            model.addAttribute("errorMessage", ex.getMessage());
            return "auth/admin-setup";
        }
    }
}
