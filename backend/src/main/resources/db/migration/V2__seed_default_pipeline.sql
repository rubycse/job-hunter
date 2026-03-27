-- Default Pipeline Template
SET @pipeline_id = UUID_TO_BIN(UUID());

INSERT INTO pipeline_template (id, name, is_default, created_at)
VALUES (@pipeline_id, 'Standard Pipeline', TRUE, NOW());

INSERT INTO stage (id, pipeline_template_id, name, display_order, description) VALUES
(UUID_TO_BIN(UUID()), @pipeline_id, 'Saved / Researching', 1, 'Interesting role saved for research and preparation'),
(UUID_TO_BIN(UUID()), @pipeline_id, 'Applying', 2, 'Preparing application materials - tailoring CV and cover letter'),
(UUID_TO_BIN(UUID()), @pipeline_id, 'Applied', 3, 'Application submitted, awaiting response'),
(UUID_TO_BIN(UUID()), @pipeline_id, 'Phone Screen', 4, 'Initial recruiter or HR screening call'),
(UUID_TO_BIN(UUID()), @pipeline_id, 'Technical Interview', 5, 'Technical assessment or coding interview'),
(UUID_TO_BIN(UUID()), @pipeline_id, 'Behavioural Interview', 6, 'Behavioural or competency-based interview'),
(UUID_TO_BIN(UUID()), @pipeline_id, 'Hiring Manager Interview', 7, 'Interview with the hiring manager'),
(UUID_TO_BIN(UUID()), @pipeline_id, 'Offer', 8, 'Offer received - reviewing and negotiating'),
(UUID_TO_BIN(UUID()), @pipeline_id, 'Accepted', 9, 'Offer accepted'),
(UUID_TO_BIN(UUID()), @pipeline_id, 'Rejected / Withdrawn', 10, 'Rejected by employer or withdrawn by you');
