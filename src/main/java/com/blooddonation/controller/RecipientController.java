package com.blooddonation.controller;

import com.blooddonation.dto.BloodRequestDto;
import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.RequestStatus;
import com.blooddonation.entity.UrgencyLevel;
import com.blooddonation.entity.User;
import com.blooddonation.service.BloodInventoryService;
import com.blooddonation.service.BloodRequestService;
import com.blooddonation.service.DonorService;
import com.blooddonation.service.UserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/recipient")
public class RecipientController {

    private final UserService userService;
    private final DonorService donorService;
    private final BloodRequestService bloodRequestService;
    private final BloodInventoryService bloodInventoryService;

    public RecipientController(UserService userService,
                               DonorService donorService,
                               BloodRequestService bloodRequestService,
                               BloodInventoryService bloodInventoryService) {
        this.userService = userService;
        this.donorService = donorService;
        this.bloodRequestService = bloodRequestService;
        this.bloodInventoryService = bloodInventoryService;
    }

    @GetMapping("/dashboard")
    public String dashboard(@AuthenticationPrincipal UserDetails currentUser, Model model) {
        User recipient = userService.findByEmailOrThrow(currentUser.getUsername());
        var allRequests = bloodRequestService.getRecipientRequests(recipient.getId(), null, PageRequest.of(0, 6));
        model.addAttribute("recipient", recipient);
        model.addAttribute("recentRequests", allRequests.getContent());
        model.addAttribute("totalRequests", allRequests.getTotalElements());
        model.addAttribute("inventoryList", bloodInventoryService.getAllInventory());
        return "recipient/dashboard";
    }

    @GetMapping("/search-donors")
    public String searchDonors(@AuthenticationPrincipal UserDetails currentUser,
                               @RequestParam(required = false) BloodGroup bloodGroup,
                               @RequestParam(required = false) String city,
                               @RequestParam(defaultValue = "0") int page,
                               Model model) {
        User recipient = userService.findByEmailOrThrow(currentUser.getUsername());
        model.addAttribute("donorsPage",
                donorService.searchAvailableDonorsForRecipient(recipient, bloodGroup, city, PageRequest.of(Math.max(page, 0), 10)));
        model.addAttribute("bloodGroups", BloodGroup.values());
        model.addAttribute("selectedBloodGroup", bloodGroup);
        model.addAttribute("city", city);
        return "recipient/search-donors";
    }

    @GetMapping("/request-blood")
    public String showRequestForm(@RequestParam(required = false) BloodGroup bloodGroup,
                                  @RequestParam(required = false) Long donorId,
                                  Model model) {
        if (!model.containsAttribute("requestDto")) {
            BloodRequestDto dto = new BloodRequestDto();
            if (bloodGroup != null) {
                dto.setBloodGroup(bloodGroup);
            }
            if (donorId != null) {
                dto.setPreferredDonorId(donorId);
            }
            model.addAttribute("requestDto", dto);
        }
        model.addAttribute("bloodGroups", BloodGroup.values());
        model.addAttribute("urgencyLevels", UrgencyLevel.values());
        return "recipient/request-blood";
    }

    @PostMapping("/request-blood")
    public String submitBloodRequest(@AuthenticationPrincipal UserDetails currentUser,
                                     @Valid @ModelAttribute("requestDto") BloodRequestDto requestDto,
                                     BindingResult bindingResult,
                                     Model model,
                                     RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            model.addAttribute("bloodGroups", BloodGroup.values());
            model.addAttribute("urgencyLevels", UrgencyLevel.values());
            return "recipient/request-blood";
        }
        User recipient = userService.findByEmailOrThrow(currentUser.getUsername());
        bloodRequestService.createRequest(recipient, requestDto);
        redirectAttributes.addFlashAttribute("successMessage",
                "Blood request submitted successfully. An administrator will review it shortly.");
        return "redirect:/recipient/requests";
    }

    @GetMapping("/requests")
    public String viewRequests(@AuthenticationPrincipal UserDetails currentUser,
                               @RequestParam(required = false) RequestStatus status,
                               @RequestParam(defaultValue = "0") int page,
                               Model model) {
        User recipient = userService.findByEmailOrThrow(currentUser.getUsername());
        model.addAttribute("requestsPage",
                bloodRequestService.getRecipientRequests(recipient.getId(), status, PageRequest.of(Math.max(page, 0), 10)));
        model.addAttribute("statuses", RequestStatus.values());
        model.addAttribute("selectedStatus", status);
        return "recipient/requests";
    }
}
