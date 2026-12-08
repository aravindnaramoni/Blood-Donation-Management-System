package com.blooddonation.controller;

import com.blooddonation.dto.DonationRecordDto;
import com.blooddonation.dto.DonorProfileUpdateDto;
import com.blooddonation.dto.InventoryUpdateDto;
import com.blooddonation.entity.BloodGroup;
import com.blooddonation.entity.Donor;
import com.blooddonation.entity.Gender;
import com.blooddonation.entity.RequestStatus;
import com.blooddonation.entity.Role;
import com.blooddonation.entity.User;
import com.blooddonation.service.BloodInventoryService;
import com.blooddonation.service.BloodRequestService;
import com.blooddonation.service.DashboardService;
import com.blooddonation.service.DonationService;
import com.blooddonation.service.DonorService;
import com.blooddonation.service.UserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/admin")
public class AdminController {

    private final DashboardService dashboardService;
    private final BloodInventoryService bloodInventoryService;
    private final DonorService donorService;
    private final UserService userService;
    private final BloodRequestService bloodRequestService;
    private final DonationService donationService;

    public AdminController(DashboardService dashboardService,
                           BloodInventoryService bloodInventoryService,
                           DonorService donorService,
                           UserService userService,
                           BloodRequestService bloodRequestService,
                           DonationService donationService) {
        this.dashboardService = dashboardService;
        this.bloodInventoryService = bloodInventoryService;
        this.donorService = donorService;
        this.userService = userService;
        this.bloodRequestService = bloodRequestService;
        this.donationService = donationService;
    }

    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        model.addAttribute("stats", dashboardService.getSystemStats());
        model.addAttribute("inventoryList", bloodInventoryService.getAllInventory());
        model.addAttribute("recentRequests",
                bloodRequestService.searchRequests(null, null, null, PageRequest.of(0, 6)).getContent());
        model.addAttribute("recentDonations",
                donationService.getAllDonations(PageRequest.of(0, 6)).getContent());
        return "admin/dashboard";
    }

    @GetMapping("/donors")
    public String listDonors(@RequestParam(required = false) BloodGroup bloodGroup,
                             @RequestParam(required = false) String city,
                             @RequestParam(required = false) String keyword,
                             @RequestParam(defaultValue = "0") int page,
                             Model model) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), 10);
        model.addAttribute("donorsPage", donorService.searchDonorsAdmin(bloodGroup, city, keyword, pageable));
        model.addAttribute("bloodGroups", BloodGroup.values());
        model.addAttribute("selectedBloodGroup", bloodGroup);
        model.addAttribute("city", city);
        model.addAttribute("keyword", keyword);
        return "admin/donors";
    }

    @GetMapping("/donors/{id}/edit")
    public String editDonorForm(@PathVariable Long id, Model model) {
        Donor donor = donorService.getByIdOrThrow(id);
        model.addAttribute("donorId", id);
        model.addAttribute("donorEmail", donor.getUser().getEmail());
        if (!model.containsAttribute("donorDto")) {
            model.addAttribute("donorDto", donorService.toUpdateDto(donor));
        }
        model.addAttribute("bloodGroups", BloodGroup.values());
        model.addAttribute("genders", Gender.values());
        return "admin/donor-edit";
    }

    @PostMapping("/donors/{id}/edit")
    public String updateDonor(@PathVariable Long id,
                              @Valid @ModelAttribute("donorDto") DonorProfileUpdateDto donorDto,
                              BindingResult bindingResult,
                              Model model,
                              RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            Donor donor = donorService.getByIdOrThrow(id);
            model.addAttribute("donorId", id);
            model.addAttribute("donorEmail", donor.getUser().getEmail());
            model.addAttribute("bloodGroups", BloodGroup.values());
            model.addAttribute("genders", Gender.values());
            return "admin/donor-edit";
        }
        donorService.updateProfile(id, donorDto);
        redirectAttributes.addFlashAttribute("successMessage", "Donor record updated successfully.");
        return "redirect:/admin/donors";
    }

    @PostMapping("/donors/{id}/delete")
    public String deleteDonor(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        donorService.deleteDonor(id);
        redirectAttributes.addFlashAttribute("successMessage", "Donor record deleted successfully.");
        return "redirect:/admin/donors";
    }

    @GetMapping("/users")
    public String listUsers(@RequestParam(required = false) Role role,
                            @RequestParam(required = false) String keyword,
                            @RequestParam(defaultValue = "0") int page,
                            Model model) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), 10);
        model.addAttribute("usersPage", userService.searchUsers(role, keyword, pageable));
        model.addAttribute("roles", Role.values());
        model.addAttribute("selectedRole", role);
        model.addAttribute("keyword", keyword);
        return "admin/users";
    }

    @GetMapping("/requests")
    public String listRequests(@RequestParam(required = false) RequestStatus status,
                               @RequestParam(required = false) BloodGroup bloodGroup,
                               @RequestParam(required = false) String city,
                               @RequestParam(defaultValue = "0") int page,
                               Model model) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), 10);
        model.addAttribute("requestsPage", bloodRequestService.searchRequests(status, bloodGroup, city, pageable));
        model.addAttribute("statuses", RequestStatus.values());
        model.addAttribute("bloodGroups", BloodGroup.values());
        model.addAttribute("selectedStatus", status);
        model.addAttribute("selectedBloodGroup", bloodGroup);
        model.addAttribute("city", city);
        return "admin/requests";
    }

    @PostMapping("/requests/{id}/status")
    public String updateRequestStatus(@PathVariable Long id,
                                      @RequestParam RequestStatus status,
                                      @RequestParam(required = false) String adminNotes,
                                      @AuthenticationPrincipal UserDetails currentUser,
                                      RedirectAttributes redirectAttributes) {
        try {
            User admin = userService.findByEmailOrThrow(currentUser.getUsername());
            bloodRequestService.updateStatus(id, status, adminNotes, admin);
            redirectAttributes.addFlashAttribute("successMessage",
                    "Request #" + id + " updated to " + status.getLabel() + ".");
        } catch (IllegalStateException | IllegalArgumentException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
        }
        return "redirect:/admin/requests";
    }

    @GetMapping("/inventory")
    public String viewInventory(Model model) {
        model.addAttribute("inventoryList", bloodInventoryService.getAllInventory());
        return "admin/inventory";
    }

    @PostMapping("/inventory/update")
    public String updateInventory(@Valid @ModelAttribute InventoryUpdateDto dto,
                                  BindingResult bindingResult,
                                  RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            redirectAttributes.addFlashAttribute("errorMessage", "Invalid stock values provided.");
            return "redirect:/admin/inventory";
        }
        bloodInventoryService.updateStock(dto.getBloodGroup(), dto.getUnitsAvailable(), dto.getMinimumThreshold());
        redirectAttributes.addFlashAttribute("successMessage",
                "Inventory updated for blood group " + dto.getBloodGroup().getLabel() + ".");
        return "redirect:/admin/inventory";
    }

    @GetMapping("/donations")
    public String viewDonations(@RequestParam(defaultValue = "0") int page, Model model) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), 10);
        model.addAttribute("donationsPage", donationService.getAllDonations(pageable));
        model.addAttribute("donors", donorService.findAllDonors());
        model.addAttribute("approvedRequests",
                bloodRequestService.searchRequests(RequestStatus.APPROVED, null, null, PageRequest.of(0, 50)).getContent());
        if (!model.containsAttribute("donationDto")) {
            model.addAttribute("donationDto", new DonationRecordDto());
        }
        return "admin/donations";
    }

    @PostMapping("/donations/record")
    public String recordDonation(@Valid @ModelAttribute("donationDto") DonationRecordDto donationDto,
                                 BindingResult bindingResult,
                                 @AuthenticationPrincipal UserDetails currentUser,
                                 RedirectAttributes redirectAttributes) {
        if (bindingResult.hasErrors()) {
            redirectAttributes.addFlashAttribute("errorMessage",
                    "Please check all required donation fields and ensure date is not in the future.");
            return "redirect:/admin/donations";
        }
        try {
            User admin = userService.findByEmailOrThrow(currentUser.getUsername());
            donationService.recordDonation(donationDto, admin);
            redirectAttributes.addFlashAttribute("successMessage",
                    "Donation recorded and blood inventory updated.");
        } catch (IllegalStateException | IllegalArgumentException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
        }
        return "redirect:/admin/donations";
    }
}
