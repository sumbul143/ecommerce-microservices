-- Initialize all PostgreSQL databases for eCommerce microservices

-- Create databases (plain CREATE; runs only on first init)
CREATE DATABASE media;
CREATE DATABASE rating;
CREATE DATABASE tax;
CREATE DATABASE promotion;

-- Connect to media database
\c media

-- Create schema
CREATE SCHEMA IF NOT EXISTS public;

-- Create media table
CREATE TABLE IF NOT EXISTS media (
    id bigserial NOT NULL,
    caption varchar(255),
    file_name varchar(255),
    file_path text,
    media_type varchar(128),
    CONSTRAINT media_pkey PRIMARY KEY (id)
);

-- Connect to rating database
\c rating

-- Create rating table
CREATE TABLE IF NOT EXISTS rating (
    id bigserial NOT NULL,
    created_by varchar(255),
    created_on timestamp(6),
    last_modified_by varchar(255),
    last_modified_on timestamp(6),
    content varchar(255),
    first_name varchar(255),
    last_name varchar(255),
    product_id bigint,
    rating_star integer NOT NULL,
    PRIMARY KEY (id)
);

-- Create sample ratings
INSERT INTO rating (product_id, rating_star, content, first_name, last_name, created_on)
VALUES
    (1, 5, 'Excellent product!', 'John', 'Doe', CURRENT_TIMESTAMP),
    (1, 4, 'Very good', 'Jane', 'Smith', CURRENT_TIMESTAMP),
    (2, 5, 'Amazing!', 'Bob', 'Johnson', CURRENT_TIMESTAMP);

-- Connect to tax database
\c tax

-- Create tax tables
CREATE TABLE IF NOT EXISTS tax_class (
    id bigserial NOT NULL,
    name varchar(255) NOT NULL,
    created_by varchar(255),
    created_on timestamp(6),
    last_modified_by varchar(255),
    last_modified_on timestamp(6),
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS tax_rate (
    id bigserial NOT NULL,
    rate float NOT NULL,
    zip_code varchar(25),
    tax_class_id bigint NOT NULL,
    state_or_province_id bigint,
    country_id bigint NOT NULL,
    created_by varchar(255),
    created_on timestamp(6),
    last_modified_by varchar(255),
    last_modified_on timestamp(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_tax_rate_tax_class FOREIGN KEY (tax_class_id) REFERENCES tax_class(id)
);

-- Insert sample tax classes
INSERT INTO tax_class (id, name, created_on)
VALUES
    (1, 'Standard', CURRENT_TIMESTAMP),
    (2, 'Reduced', CURRENT_TIMESTAMP),
    (3, 'Zero-rated', CURRENT_TIMESTAMP);

-- Insert sample tax rates
INSERT INTO tax_rate (rate, zip_code, tax_class_id, country_id, created_on)
VALUES
    (0.1, '10001', 1, 1, CURRENT_TIMESTAMP),
    (0.05, '10002', 2, 1, CURRENT_TIMESTAMP),
    (0.0, '10003', 3, 1, CURRENT_TIMESTAMP);

-- Connect to promotion database
\c promotion

-- Create promotion table
CREATE TABLE IF NOT EXISTS promotion (
    id bigserial NOT NULL,
    name varchar(255) NOT NULL,
    slug varchar(255) NOT NULL,
    description varchar(255),
    coupon_code varchar(255),
    discount_percentage bigint NOT NULL,
    discount_amount bigint NOT NULL,
    is_active boolean NOT NULL,
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    created_by varchar(255),
    created_on timestamp with time zone,
    last_modified_by varchar(255),
    last_modified_on timestamp with time zone,
    PRIMARY KEY (id)
);

-- Create index on slug for quick lookup
CREATE INDEX IF NOT EXISTS idx_promotion_slug ON promotion(slug);
CREATE INDEX IF NOT EXISTS idx_promotion_coupon_code ON promotion(coupon_code);

-- Insert sample promotions
INSERT INTO promotion (name, slug, description, coupon_code, discount_percentage, discount_amount, is_active, created_on)
VALUES
    ('Summer Sale', 'summer-sale', 'Get 10% off on all products', 'SUMMER10', 10, 0, true, CURRENT_TIMESTAMP),
    ('Black Friday', 'black-friday', 'Get $50 off on orders over $200', 'BF2024', 0, 50, true, CURRENT_TIMESTAMP),
    ('New Year Promotion', 'new-year-promo', 'Get 15% off', 'NEWYEAR15', 15, 0, true, CURRENT_TIMESTAMP);

-- Grant permissions (optional, adjust as needed)
GRANT ALL PRIVILEGES ON DATABASE media TO admin;
GRANT ALL PRIVILEGES ON DATABASE rating TO admin;
GRANT ALL PRIVILEGES ON DATABASE tax TO admin;
GRANT ALL PRIVILEGES ON DATABASE promotion TO admin;
