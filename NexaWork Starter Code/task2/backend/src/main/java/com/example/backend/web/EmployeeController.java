package com.example.backend.web;


import com.example.backend.model.Employee;
import com.example.backend.service.EmployeeService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Random;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "*")
public class EmployeeController {

    private final EmployeeService service;

    public EmployeeController(EmployeeService service) {
        this.service = service;
    }


    @GetMapping
    public List<Employee> list() {
        return service.findAll();
    }


    @PostMapping
    public ResponseEntity<?> create(@RequestBody Employee employee) {
        Employee saved = service.create(employee);
        if (employee.getAvatarUrl() == null || employee.getAvatarUrl().isEmpty()) {
            int randomId = new Random().nextInt(100);

            String gender = Math.random() < 0.5 ? "men" : "women";
            String avatarUrl = "https://randomuser.me/api/portraits/" + gender + "/" + randomId + ".jpg";
            employee.setAvatarUrl(avatarUrl);
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }


    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id,
                                    @RequestBody Employee updated) {
        return service.update(id, updated)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!service.delete(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }

}