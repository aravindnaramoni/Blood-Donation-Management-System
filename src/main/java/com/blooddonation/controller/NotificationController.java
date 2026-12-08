package com.blooddonation.controller;

import com.blooddonation.entity.User;
import com.blooddonation.service.NotificationService;
import com.blooddonation.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserService userService;

    public NotificationController(NotificationService notificationService, UserService userService) {
        this.notificationService = notificationService;
        this.userService = userService;
    }

    @GetMapping
    public String viewNotifications(@AuthenticationPrincipal UserDetails currentUser, Model model) {
        User user = userService.findByEmailOrThrow(currentUser.getUsername());
        model.addAttribute("notifications", notificationService.getUserNotifications(user.getId()));
        return "notifications";
    }

    @PostMapping("/{id}/read")
    public String markRead(@PathVariable Long id,
                           @AuthenticationPrincipal UserDetails currentUser,
                           HttpServletRequest request) {
        User user = userService.findByEmailOrThrow(currentUser.getUsername());
        notificationService.markAsRead(id, user.getId());
        String referer = request.getHeader("Referer");
        return "redirect:" + (referer != null && !referer.isBlank() ? referer : "/notifications");
    }

    @PostMapping("/read-all")
    public String markAllRead(@AuthenticationPrincipal UserDetails currentUser,
                              HttpServletRequest request,
                              RedirectAttributes redirectAttributes) {
        User user = userService.findByEmailOrThrow(currentUser.getUsername());
        notificationService.markAllAsRead(user.getId());
        redirectAttributes.addFlashAttribute("successMessage", "All notifications marked as read.");
        String referer = request.getHeader("Referer");
        return "redirect:" + (referer != null && !referer.isBlank() ? referer : "/notifications");
    }
}
