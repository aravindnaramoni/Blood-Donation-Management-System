package com.blooddonation.controller;

import com.blooddonation.dto.DonorProfileUpdateDto;
import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.Donor;
import com.blooddonation.entity.Gender;
import com.blooddonation.entity.RequestStatus;
import com.blooddonation.service.BloodRequestService;
import com.blooddonation.service.DonationService;
import com.blooddonation.service.DonorService;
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
@RequestMapping("/donor")
public class DonorController {

    private final DonorService donorService;
    private final DonationService donationService;
    private final BloodRequestService bloodRequestService;

    public DonorController(DonorService donorService,
                           DonationService donationService,
                           BloodRequestService bloodRequestService) {
        this.donorService = donorService;
        this.donationService = donationService;
        this.bloodRequestService = bloodRequestService;
    }

    @GetMapping("/dashboard")
    public String dashboard(@AuthenticationPrincipal UserDetails currentUser, Model model) {
        Donor donor = donorService.getByEmailOrThrow(currentUser.getUsername());
        model.addAttribute("donor", donor);
        model.addAttribute("totalDonations", donationService.countDonorDonations(donor.getId()));
        model.addAttribute("totalUnitsDonated", donationService.sumDonorUnits(donor.getId()));
        model.addAttribute("matchingRequests",
                bloodRequestService.searchRequests(RequestStatus.PENDING, donor.getBloodGroup(), null, PageRequest.of(0, 5)).getContent());
        model.addAttribute("recentDonations",
                donationService.getDonorDonations(donor.getId(), PageRequest.of(0, 5)).getContent());
        return "donor/dashboard";
    }

    @GetMapping("/profile")
    public String viewProfile(@AuthenticationPrincipal UserDetails currentUser, Model model) {
        Donor donor = donorService.getByEmailOrThrow(currentUser.getUsername());
        model.addAttribute("donor", donor);
        if (!model.containsAttribute("profileDto")) {
            model.addAttribute("profileDto", donorService.toUpdateDto(donor));
        }
        model.addAttribute("bloodGroups", BloodGroup.values());
        model.addAttribute("genders", Gender.values());
        return "donor/profile";
    }

    @PostMapping("/profile")
    public String updateProfile(@AuthenticationPrincipal UserDetails currentUser,
                                @Valid @ModelAttribute("profileDto") DonorProfileUpdateDto profileDto,
                                BindingResult bindingResult,
                                Model model,
                                RedirectAttributes redirectAttributes) {
        Donor donor = donorService.getByEmailOrThrow(currentUser.getUsername());
        if (bindingResult.hasErrors()) {
            model.addAttribute("donor", donor);
            model.addAttribute("bloodGroups", BloodGroup.values());
            model.addAttribute("genders", Gender.values());
            return "donor/profile";
        }
        donorService.updateProfile(donor.getId(), profileDto);
        redirectAttributes.addFlashAttribute("successMessage", "Your donor profile has been updated.");
        return "redirect:/donor/profile";
    }

    @PostMapping("/availability/toggle")
    public String toggleAvailability(@AuthenticationPrincipal UserDetails currentUser,
                                     RedirectAttributes redirectAttributes) {
        boolean nowAvailable = donorService.toggleAvailability(currentUser.getUsername());
        redirectAttributes.addFlashAttribute("successMessage",
                nowAvailable ? "Availability set to Available for donation." : "Availability set to Unavailable.");
        return "redirect:/donor/dashboard";
    }

    @GetMapping("/requests")
    public String viewBloodRequests(@AuthenticationPrincipal UserDetails currentUser,
                                    @RequestParam(required = false) BloodGroup bloodGroup,
                                    @RequestParam(required = false) String city,
                                    @RequestParam(defaultValue = "0") int page,
                                    Model model) {
        Donor donor = donorService.getByEmailOrThrow(currentUser.getUsername());
        model.addAttribute("donor", donor);
        model.addAttribute("requestsPage",
                bloodRequestService.searchRequests(RequestStatus.PENDING, bloodGroup, city, PageRequest.of(Math.max(page, 0), 10)));
        model.addAttribute("bloodGroups", BloodGroup.values());
        model.addAttribute("selectedBloodGroup", bloodGroup);
        model.addAttribute("city", city);
        return "donor/requests";
    }

    @PostMapping("/requests/{id}/respond")
    public String respondToBloodRequest(@PathVariable Long id,
                                        @RequestParam boolean accept,
                                        @RequestParam(required = false) String note,
                                        @AuthenticationPrincipal UserDetails currentUser,
                                        RedirectAttributes redirectAttributes) {
        Donor donor = donorService.getByEmailOrThrow(currentUser.getUsername());
        bloodRequestService.respondToRequest(id, donor, accept, note);
        redirectAttributes.addFlashAttribute("successMessage",
                accept
                        ? "Thank you! Your pledge has been sent to the recipient via notification."
                        : "Your availability response has been sent to the recipient.");
        return "redirect:/donor/requests";
    }

    @GetMapping("/history")
    public String donationHistory(@AuthenticationPrincipal UserDetails currentUser,
                                  @RequestParam(defaultValue = "0") int page,
                                  Model model) {
        Donor donor = donorService.getByEmailOrThrow(currentUser.getUsername());
        model.addAttribute("donor", donor);
        model.addAttribute("donationsPage",
                donationService.getDonorDonations(donor.getId(), PageRequest.of(Math.max(page, 0), 10)));
        model.addAttribute("totalDonations", donationService.countDonorDonations(donor.getId()));
        model.addAttribute("totalUnitsDonated", donationService.sumDonorUnits(donor.getId()));
        return "donor/history";
    }
}
