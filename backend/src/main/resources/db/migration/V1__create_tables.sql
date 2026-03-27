CREATE TABLE pipeline_template (
    id BINARY(16) NOT NULL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE stage (
    id BINARY(16) NOT NULL PRIMARY KEY,
    pipeline_template_id BINARY(16) NOT NULL,
    name VARCHAR(100) NOT NULL,
    display_order INT NOT NULL,
    description VARCHAR(500),
    CONSTRAINT fk_stage_pipeline FOREIGN KEY (pipeline_template_id) REFERENCES pipeline_template(id) ON DELETE CASCADE
);

CREATE TABLE job_application (
    id BINARY(16) NOT NULL PRIMARY KEY,
    company_name VARCHAR(200) NOT NULL,
    job_title VARCHAR(200) NOT NULL,
    job_url VARCHAR(2000),
    job_description TEXT,
    location VARCHAR(200),
    work_mode VARCHAR(20),
    job_type VARCHAR(20),
    source VARCHAR(100),
    salary_min DECIMAL(12,2),
    salary_max DECIMAL(12,2),
    salary_currency VARCHAR(3) DEFAULT 'GBP',
    current_stage_id BINARY(16) NOT NULL,
    excitement_rating INT,
    next_follow_up_date DATE,
    application_deadline DATE,
    date_applied DATE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_application_stage FOREIGN KEY (current_stage_id) REFERENCES stage(id)
);

CREATE TABLE document (
    id BINARY(16) NOT NULL PRIMARY KEY,
    job_application_id BINARY(16) NOT NULL,
    file_name VARCHAR(500) NOT NULL,
    file_type VARCHAR(20) NOT NULL,
    content_type VARCHAR(200),
    storage_path VARCHAR(1000) NOT NULL,
    uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_document_application FOREIGN KEY (job_application_id) REFERENCES job_application(id) ON DELETE CASCADE
);

CREATE TABLE note (
    id BINARY(16) NOT NULL PRIMARY KEY,
    job_application_id BINARY(16) NOT NULL,
    stage_id BINARY(16),
    type VARCHAR(30) NOT NULL DEFAULT 'GENERAL',
    title VARCHAR(200),
    content TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_note_application FOREIGN KEY (job_application_id) REFERENCES job_application(id) ON DELETE CASCADE,
    CONSTRAINT fk_note_stage FOREIGN KEY (stage_id) REFERENCES stage(id)
);

CREATE INDEX idx_job_application_stage ON job_application(current_stage_id);
CREATE INDEX idx_job_application_company ON job_application(company_name);
CREATE INDEX idx_note_application ON note(job_application_id);
CREATE INDEX idx_document_application ON document(job_application_id);
CREATE INDEX idx_stage_pipeline ON stage(pipeline_template_id);
