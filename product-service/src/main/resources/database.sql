
CREATE TABLE categories (
	category_id INT(11) NOT NULL PRIMARY KEY AUTO_INCREMENT,
	parent_category_id INT(11),
	category_title VARCHAR(255),
	image_url VARCHAR(255),
	created_at TIMESTAMP DEFAULT LOCALTIMESTAMP NOT NULL NULL_TO_DEFAULT,
	updated_at TIMESTAMP
);

-- Insert dữ liệu vào bảng categories
INSERT INTO categories (parent_category_id, category_title, image_url, created_at, updated_at)
VALUES
    (NULL, 'Electronics', 'http://hoangtien2k3.com/electronics.jpg', CURRENT_TIMESTAMP, NULL),
    (NULL, 'Clothing', 'http://hoangtien2k3.com/clothing.jpg', CURRENT_TIMESTAMP, NULL),
    (1, 'Laptops', 'http://hoangtien2k3.com/laptops.jpg', CURRENT_TIMESTAMP, NULL),
    (1, 'Smartphones', 'http://hoangtien2k3.com/smartphones.jpg', CURRENT_TIMESTAMP, NULL),
    (2, 'T-Shirts', 'http://hoangtien2k3.com/tshirts.jpg', CURRENT_TIMESTAMP, NULL);


CREATE TABLE products (
	product_id INT(11) NOT NULL PRIMARY KEY AUTO_INCREMENT,
	category_id INT(11),
	product_title VARCHAR(255),
	image_url VARCHAR(255),
	sku VARCHAR(255),
	price_unit DECIMAL(7, 2),
	quantity INT(11),
	created_at TIMESTAMP DEFAULT LOCALTIMESTAMP NOT NULL NULL_TO_DEFAULT,
	updated_at TIMESTAMP
);


-- Insert dữ liệu vào bảng products
INSERT INTO products (category_id, product_title, image_url, sku, price_unit, quantity, created_at, updated_at)
VALUES
    (3, 'Laptop Model A', 'http://hoangtien2k3.com/laptopA.jpg', 'SKU001', 999.99, 10, CURRENT_TIMESTAMP, NULL),
    (3, 'Laptop Model B', 'http://hoangtien2k3.com/laptopB.jpg', 'SKU002', 1299.99, 5, CURRENT_TIMESTAMP, NULL),
    (4, 'Smartphone Model X', 'http://hoangtien2k3.com/smartphoneX.jpg', 'SKU101', 599.99, 20, CURRENT_TIMESTAMP, NULL),
    (4, 'Smartphone Model Y', 'http://hoangtien2k3.com/smartphoneY.jpg', 'SKU102', 699.99, 15, CURRENT_TIMESTAMP, NULL),
    (5, 'T-Shirt Red', 'http://hoangtien2k3.com/tshirtRed.jpg', 'SKU200', 19.99, 50, CURRENT_TIMESTAMP, NULL),
    (5, 'T-Shirt Blue', 'http://hoangtien2k3.com/tshirtBlue.jpg', 'SKU201', 19.99, 30, CURRENT_TIMESTAMP, NULL);


ALTER TABLE categories
    ADD CONSTRAINT fk7_assign
    FOREIGN KEY (parent_category_id)
    REFERENCES categories (category_id);


ALTER TABLE products
    ADD CONSTRAINT fk8_assign
    FOREIGN KEY (category_id)
    REFERENCES categories (category_id);


-- Create suppliers table
CREATE TABLE suppliers (
	supplier_id INT(11) NOT NULL PRIMARY KEY AUTO_INCREMENT,
	supplier_name VARCHAR(255) NOT NULL,
	contact_person VARCHAR(255),
	email VARCHAR(255) UNIQUE,
	phone VARCHAR(20),
	address VARCHAR(255),
	city VARCHAR(100),
	state VARCHAR(100),
	postal_code VARCHAR(20),
	country VARCHAR(100),
	rating DECIMAL(3, 2),
	is_active BOOLEAN DEFAULT true,
	created_at TIMESTAMP DEFAULT LOCALTIMESTAMP NOT NULL NULL_TO_DEFAULT,
	updated_at TIMESTAMP
);

-- Insert sample data into suppliers
INSERT INTO suppliers (supplier_name, contact_person, email, phone, address, city, state, postal_code, country, rating, is_active, created_at, updated_at)
VALUES
    ('Tech Supplies Inc', 'John Smith', 'contact@techsupplies.com', '+1-555-0100', '123 Tech Street', 'San Francisco', 'CA', '94105', 'USA', 4.5, true, CURRENT_TIMESTAMP, NULL),
    ('Global Electronics', 'Maria Garcia', 'hello@globalelectronics.com', '+1-555-0101', '456 Electronics Ave', 'New York', 'NY', '10001', 'USA', 4.7, true, CURRENT_TIMESTAMP, NULL),
    ('Fashion World Ltd', 'David Chen', 'orders@fashionworld.com', '+1-555-0102', '789 Fashion Blvd', 'Los Angeles', 'CA', '90001', 'USA', 4.3, true, CURRENT_TIMESTAMP, NULL),
    ('Quality Import Co', 'Sarah Johnson', 'sales@qualityimport.com', '+1-555-0103', '321 Import Way', 'Chicago', 'IL', '60601', 'USA', 4.2, true, CURRENT_TIMESTAMP, NULL),
    ('Premium Products', 'Marcus Williams', 'info@premiumproducts.com', '+1-555-0104', '654 Premium Road', 'Houston', 'TX', '77001', 'USA', 4.8, true, CURRENT_TIMESTAMP, NULL);

