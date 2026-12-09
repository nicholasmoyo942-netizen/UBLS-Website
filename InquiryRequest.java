package bw.ub.lawsociety.inquiry;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record InquiryRequest(
    @NotBlank @Size(max=120) String name,
    @NotBlank @Email @Size(max=190) String email,
    @Size(max=40) String phone,
    @NotBlank @Size(max=180) String subject,
    @NotBlank @Size(max=10000) String message
) {}