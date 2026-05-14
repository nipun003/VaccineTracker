package com.vaccine.dto;

public class ParentDTO {

    private String name;
    private String email;
    private String password;
    private String contact;   // ✅ REQUIRED
    private String address;   // ✅ REQUIRED

    // ✅ GETTERS
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public String getContact() { return contact; }
    public String getAddress() { return address; }

    // ✅ SETTERS
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
    public void setContact(String contact) { this.contact = contact; }
    public void setAddress(String address) { this.address = address; }
}