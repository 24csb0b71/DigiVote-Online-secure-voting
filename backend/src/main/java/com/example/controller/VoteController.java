package com.example.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import com.example.entity.Vote;
import com.example.entity.Candidate;
import com.example.entity.Student;
import com.example.entity.ElectionConfig;
import com.example.service.VoteService;
import com.example.service.CandidateService;
import com.example.service.PositionService;
import com.example.service.UserService;
import com.example.service.ElectionSchedulerService;
import com.example.repo.VoteRepository;

@RestController
@RequestMapping("/api/voting")
@CrossOrigin(origins = "http://localhost:5173")
public class VoteController {
    @Autowired
    private VoteService voteService;

    @Autowired
    private CandidateService candidateService;

    @Autowired
    private PositionService positionService;

    @Autowired
    private UserService userService;

    @Autowired
    private ElectionSchedulerService electionSchedulerService;

    @Autowired
    private VoteRepository voteRepository;

    @GetMapping("/all")
    public List<Vote> getAll() {
        return voteService.getAllUsers();
    }

    @PostMapping("/vote")
    public ResponseEntity<String> vote(@RequestBody Vote credentials){
        String savedVote = voteService.saveVote(credentials);
        if (savedVote.equals("Vote cast successfully!")) {
            return ResponseEntity.ok(savedVote);
        } else {
            return ResponseEntity.status(409).body(savedVote);
        }
    }

    @GetMapping("/results")
    public ResponseEntity<?> getResults(@RequestParam(value = "is_admin", defaultValue = "false") boolean isAdmin) {
        ElectionConfig config = electionSchedulerService.getSchedule();
        if (!isAdmin && (config == null || !"CLOSED".equals(config.getStatus()))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Results will be available after voting ends.");
        }

        List<Candidate> candidates = candidateService.getAllApprovedCandidates();
        List<Map<String, Object>> resultsList = new java.util.ArrayList<>();

        for (Candidate c : candidates) {
            long votes = voteRepository.countByCandidateId(c.getCandidateId());
            Student s = userService.getUserByStudentId(c.getStudentId());
            String studentName = s != null ? s.getsName() : "Unknown Student";
            String positionName = positionService.getName(c.getPositionId());

            Map<String, Object> candidateMap = new java.util.HashMap<>();
            candidateMap.put("candidateId", c.getCandidateId());
            candidateMap.put("studentId", c.getStudentId());
            candidateMap.put("sname", studentName);
            candidateMap.put("positionId", c.getPositionId());
            candidateMap.put("positionName", positionName);
            candidateMap.put("manifesto", c.getManifesto());
            candidateMap.put("imgSrc", c.getImg_src());
            candidateMap.put("voteCount", votes);

            resultsList.add(candidateMap);
        }

        return ResponseEntity.ok(resultsList);
    }
}