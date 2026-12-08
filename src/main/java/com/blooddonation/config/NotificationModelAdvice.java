package com.blooddonation.config;

import com.blooddonation.entity.Notification;
import com.blooddonation.entity.User;
import com.blooddonation.service.NotificationService;
import com.blooddonation.service.UserService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

import java.util.Collections;
import java.util.List;

@ControllerAdvice
public class NotificationModelAdvice {

    private final NotificationService notificationService;
    private final UserService userService;

    public NotificationModelAdvice(NotificationService notificationService, UserService userService) {
        this.notificationService = notificationService;
        this.userService = userService;
    }

    @ModelAttribute("unreadNotificationCount")
    public long unreadNotificationCount(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            return 0L;
        }
        User user = userService.findByEmailOrThrow(authentication.getName());
        return notificationService.getUnreadCount(user.getId());
    }

    @ModelAttribute("headerNotifications")
    public List<Notification> headerNotifications(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            return Collections.emptyList();
        }
        User user = userService.findByEmailOrThrow(authentication.getName());
        return notificationService.getUserNotifications(user.getId());
    }
}
