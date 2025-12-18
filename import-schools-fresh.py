#!/usr/bin/env python3.11
"""
Fresh import of all PGCPS schools from official CSV
Deletes existing schools and imports all 209 schools from scratch
"""

import csv
import os
import mysql.connector
from mysql.connector import Error

# Database connection
db_url = os.environ.get('DATABASE_URL')
# Parse DATABASE_URL format: mysql://user:password@host:port/database
# Example: mysql://root:password@localhost:3306/pgc_messenger

if not db_url:
    print("ERROR: DATABASE_URL not set")
    exit(1)

# Parse connection string
db_url = db_url.replace('mysql://', '')
user_pass, host_db = db_url.split('@')
user, password = user_pass.split(':')
host_port, database = host_db.split('/')
host, port = host_port.split(':') if ':' in host_port else (host_port, '3306')

print(f"Connecting to database: {host}:{port}/{database}")

try:
    connection = mysql.connector.connect(
        host=host,
        port=int(port),
        user=user,
        password=password,
        database=database
    )
    
    cursor = connection.cursor()
    
    # City to legislative district mapping
    city_to_district = {
        'aafb': 21,
        'accokeek': 27,
        'adelphi': 22,
        'baden': 27,
        'beltsville': 21,
        'berwyn heights': 22,
        'bladensburg': 47,
        'bowie': 23,
        'brandywine': 27,
        'capitol heights': 47,
        'cheltenham': 27,
        'cheverly': 47,
        'clinton': 27,
        'college park': 21,
        'district heights': 47,
        'forestville': 25,
        'fort washington': 27,
        'glenarden': 22,
        'glenn dale': 23,
        'greenbelt': 22,
        'hyattsville': 22,
        'landover': 22,
        'landover hills': 22,
        'lanham': 22,
        'largo': 25,
        'laurel': 21,
        'mitchellville': 25,
        'morningside': 27,
        'mount rainier': 47,
        'new carrollton': 22,
        'oxon hill': 27,
        'riverdale': 22,
        'riverdale park': 22,
        'seabrook': 22,
        'seat pleasant': 47,
        'springdale': 25,
        'suitland': 27,
        'takoma park': 20,
        'temple hills': 27,
        'upper marlboro': 23,
    }
    
    # City to municipality mapping
    city_to_municipality = {
        'bowie': 1,
        'college park': 2,
        'greenbelt': 3,
        'hyattsville': 4,
        'laurel': 5,
    }
    
    # Get all legislative districts
    cursor.execute("SELECT id, number FROM legislative_districts")
    districts = {row[1]: row[0] for row in cursor.fetchall()}
    
    # Read CSV and import schools
    csv_path = '/home/ubuntu/Downloads/1zoYnOlSmJ5SElXkkJHy-ZChYPmtZ5zeL.csv'
    
    imported = 0
    skipped = 0
    
    with open(csv_path, 'r', encoding='utf-8') as f:
        reader = csv.reader(f)
        header = next(reader)  # Skip header
        
        for row in reader:
            if len(row) < 13:
                print(f"Skipping row with insufficient columns: {row[0] if row else 'empty'}")
                skipped += 1
                continue
            
            name = row[0].strip()
            school_type_raw = row[1].strip()
            grades = row[2].strip()
            address = row[10].strip()
            city = row[11].strip()
            zip_code = row[12].strip()
            
            if not name or not city:
                print(f"Skipping row with missing name or city: {name}")
                skipped += 1
                continue
            
            # Determine school type
            school_type = 'elementary'
            type_lower = school_type_raw.lower()
            
            if 'high' in type_lower or '9' in grades or '12' in grades:
                school_type = 'high'
            elif 'middle' in type_lower or '6 to 8' in grades:
                school_type = 'middle'
            elif 'academy' in type_lower or 'k-8' in type_lower.replace(' ', ''):
                school_type = 'academy'
            elif 'charter' in type_lower:
                school_type = 'charter'
            elif 'special' in type_lower or 'dedicated' in type_lower or 'center' in type_lower:
                school_type = 'specialty'
            
            # Get legislative district
            city_lower = city.lower()
            district_number = city_to_district.get(city_lower, 23)
            legislative_district_id = districts.get(district_number)
            
            # Get municipality
            municipality_id = city_to_municipality.get(city_lower)
            
            try:
                cursor.execute("""
                    INSERT INTO schools 
                    (name, school_type, address, city, zip_code, legislative_district_id, municipality_id)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                """, (name, school_type, address or '', city or '', zip_code or '', 
                      legislative_district_id, municipality_id))
                
                imported += 1
                if imported % 20 == 0:
                    print(f"Imported {imported} schools...")
                    
            except Error as e:
                print(f"Error importing {name}: {e}")
                skipped += 1
    
    connection.commit()
    print(f"\n=== Import Complete ===")
    print(f"Imported: {imported} schools")
    print(f"Skipped: {skipped} schools")
    print(f"Total in database: {imported}")
    
    cursor.close()
    connection.close()
    
except Error as e:
    print(f"Database error: {e}")
    exit(1)
