const courses = [
    {
        "Sl No": 1,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q4103",
        "Job Role Name": "Runway Operator(Options: Airside Vehicle Operator)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 2,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q4101",
        "Job Role Name": "Airport Crash Fire Tenders and Rescue Crew",
        "NSQF Level": "4"
    },
    {
        "Sl No": 3,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q4201",
        "Job Role Name": "Airport Safety Crew",
        "NSQF Level": "5"
    },
    {
        "Sl No": 4,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q2301",
        "Job Role Name": "Wellness Neurotherapist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 5,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0605",
        "Job Role Name": "Airline Cabin Crew",
        "NSQF Level": "4"
    },
    {
        "Sl No": 6,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q2008",
        "Job Role Name": "Seat and Safety equipment technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 7,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q2201",
        "Job Role Name": "Yoga Instructor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 8,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q3001",
        "Job Role Name": "Gym Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 9,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q3106",
        "Job Role Name": "Aerospace Design Assistant(Elective 1: Mechanical)(Elective 2: Electrical)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 10,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q3207",
        "Job Role Name": "Aerospace Software Testing Engineer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 11,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q2001",
        "Job Role Name": "Aircraft Powerplant Technician(Options: Aerospace Welder)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 12,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q3101",
        "Job Role Name": "Design Engineer Aerodynamics",
        "NSQF Level": "6"
    },
    {
        "Sl No": 13,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q3102",
        "Job Role Name": "Design Engineer Avionics/Electrical systems",
        "NSQF Level": "6"
    },
    {
        "Sl No": 14,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q1001",
        "Job Role Name": "Aerospace CNC Machinist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 15,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q1101",
        "Job Role Name": "Aerospace Welder",
        "NSQF Level": "3"
    },
    {
        "Sl No": 16,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q3103",
        "Job Role Name": "Aerospace Structural Engineer(Elective 1: Designer)(Elective 2: Analyst)",
        "NSQF Level": "6"
    },
    {
        "Sl No": 17,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q3308",
        "Job Role Name": "Aerospace Design Quality Assurance Engineer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 18,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q3209",
        "Job Role Name": "Aerospace Design Testing Engineer Mechanical Systems",
        "NSQF Level": "6"
    },
    {
        "Sl No": 19,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q3104",
        "Job Role Name": "Design Engineer Aerospace Systems Integrator",
        "NSQF Level": "7"
    },
    {
        "Sl No": 20,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q3105",
        "Job Role Name": "Design Engineer Aerospace Propulsion Systems",
        "NSQF Level": "6"
    },
    {
        "Sl No": 21,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5602",
        "Job Role Name": "Facility Store Keeper",
        "NSQF Level": "4"
    },
    {
        "Sl No": 22,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0204",
        "Job Role Name": "Laundry Valet",
        "NSQF Level": "3"
    },
    {
        "Sl No": 23,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2302",
        "Job Role Name": "Associate- F & A Complex",
        "NSQF Level": "7"
    },
    {
        "Sl No": 24,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0501",
        "Job Role Name": "SOFTWARE DEVELOPER",
        "NSQF Level": "7"
    },
    {
        "Sl No": 25,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0432",
        "Job Role Name": "Jumbo Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 26,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q2401",
        "Job Role Name": "Microfinance Executive",
        "NSQF Level": "3"
    },
    {
        "Sl No": 27,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5801",
        "Job Role Name": "Billing Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 28,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4401",
        "Job Role Name": "Design Engineer - EA",
        "NSQF Level": "7"
    },
    {
        "Sl No": 29,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4601",
        "Job Role Name": "Software Engineer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 30,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0436",
        "Job Role Name": "Reclamation Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 31,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q8202",
        "Job Role Name": "Insolvency & Bankruptcy Associate",
        "NSQF Level": "5"
    },
    {
        "Sl No": 32,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q8101",
        "Job Role Name": "Accounts Executive",
        "NSQF Level": "5"
    },
    {
        "Sl No": 33,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q5001",
        "Job Role Name": "Test Engineer - Hardware",
        "NSQF Level": "7"
    },
    {
        "Sl No": 34,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4701",
        "Job Role Name": "Hardware Engineer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 35,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2112",
        "Job Role Name": "Receiving Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 36,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0422",
        "Job Role Name": "SDL / LHD Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 37,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q0101",
        "Job Role Name": "Cardiac Care Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 38,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0315",
        "Job Role Name": "Lab Chemist - Finished Product Testing",
        "NSQF Level": "4"
    },
    {
        "Sl No": 39,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1111",
        "Job Role Name": "SHOWROOM HOSTESS / HOST cum Customer Relationship Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 40,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5601",
        "Job Role Name": "Procurement Executive (FM)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 41,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q5402",
        "Job Role Name": "Final Testing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 42,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4502",
        "Job Role Name": "Tour Guide",
        "NSQF Level": "4"
    },
    {
        "Sl No": 43,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4401",
        "Job Role Name": "Meeting, Conference and Event Planner",
        "NSQF Level": "5"
    },
    {
        "Sl No": 44,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4501",
        "Job Role Name": "Technical Writer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 45,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2501",
        "Job Role Name": "Associate-Recruitment",
        "NSQF Level": "5"
    },
    {
        "Sl No": 46,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1012",
        "Job Role Name": "Dealership Sales cum VAS executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 47,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1409",
        "Job Role Name": "Automotive Engine Repair Technician Level 4",
        "NSQF Level": "Level 4"
    },
    {
        "Sl No": 48,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0434",
        "Job Role Name": "Ore Processing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 49,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0431",
        "Job Role Name": "Track Layer Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 50,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q4101",
        "Job Role Name": "Cluster In-Charge",
        "NSQF Level": "5"
    },
    {
        "Sl No": 51,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q6305",
        "Job Role Name": "Assembly Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 52,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0212",
        "Job Role Name": "Jack Hammer Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 53,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5702",
        "Job Role Name": "Water Tank Cleaner",
        "NSQF Level": "4"
    },
    {
        "Sl No": 54,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0501",
        "Job Role Name": "Drug Regulatory Affairs Chemist",
        "NSQF Level": "5"
    },
    {
        "Sl No": 55,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q3111",
        "Job Role Name": "Service Technician \u2013 Home Appliances (Options: Washing Machine/ Water Purifier / Microwave Oven)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 56,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4801",
        "Job Role Name": "Quality Engineer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 57,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2502",
        "Job Role Name": "Associate - Human Resource Outsourcing",
        "NSQF Level": "7"
    },
    {
        "Sl No": 58,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2601",
        "Job Role Name": "Analyst-Research",
        "NSQF Level": "7"
    },
    {
        "Sl No": 59,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q6303",
        "Job Role Name": "Sales/Pre Sales Executive",
        "NSQF Level": "7"
    },
    {
        "Sl No": 60,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q6601",
        "Job Role Name": "Design Engineer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 61,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q7901",
        "Job Role Name": "Hand Rolled Agarbatti Maker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 62,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0401",
        "Job Role Name": "Kitchen Steward",
        "NSQF Level": "3"
    },
    {
        "Sl No": 63,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0503",
        "Job Role Name": "Clinical Research Associate",
        "NSQF Level": "5"
    },
    {
        "Sl No": 64,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q4102",
        "Job Role Name": "Cluster Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 65,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0417",
        "Job Role Name": "Roof Bolter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 66,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0420",
        "Job Role Name": "Winding Engine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 67,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0103",
        "Job Role Name": "Bell Captain",
        "NSQF Level": "5"
    },
    {
        "Sl No": 68,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5701",
        "Job Role Name": "Surface Polisher",
        "NSQF Level": "4"
    },
    {
        "Sl No": 69,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q0501",
        "Job Role Name": "Phlebotomy Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 70,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1603",
        "Job Role Name": "Warranty Processor Level 4",
        "NSQF Level": "4"
    },
    {
        "Sl No": 71,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0427",
        "Job Role Name": "Mining Mate",
        "NSQF Level": "5"
    },
    {
        "Sl No": 72,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0306",
        "Job Role Name": "Captain",
        "NSQF Level": "6"
    },
    {
        "Sl No": 73,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q2302",
        "Job Role Name": "Emergency Medical Technician-Advanced",
        "NSQF Level": "5"
    },
    {
        "Sl No": 74,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0202",
        "Job Role Name": "Rig Mounted Drill Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 75,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4102",
        "Job Role Name": "Market Research Associate",
        "NSQF Level": "7"
    },
    {
        "Sl No": 76,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0109",
        "Job Role Name": "Front Office Executive",
        "NSQF Level": "5"
    },
    {
        "Sl No": 77,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q2401",
        "Job Role Name": "Dental Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 78,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0312",
        "Job Role Name": "Lab Chemist - Incoming raw material testing",
        "NSQF Level": "4"
    },
    {
        "Sl No": 79,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q1608",
        "Job Role Name": "Aerospace Precision Mechanical Assembly Fitter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 80,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6204",
        "Job Role Name": "Product Specialist Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 81,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0101",
        "Job Role Name": "Mine Driller (Exploration)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 82,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0404",
        "Job Role Name": "Chef-de-partie",
        "NSQF Level": "6"
    },
    {
        "Sl No": 83,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0506",
        "Job Role Name": "Language Translator",
        "NSQF Level": "7"
    },
    {
        "Sl No": 84,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q8102",
        "Job Role Name": "DAS Set Top Box Installation & Service Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 85,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q3001",
        "Job Role Name": "Associate- Supply Chain Management",
        "NSQF Level": "7"
    },
    {
        "Sl No": 86,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0439",
        "Job Role Name": "Fireman",
        "NSQF Level": "4"
    },
    {
        "Sl No": 87,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0424",
        "Job Role Name": "Mine Machinist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 88,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0313",
        "Job Role Name": "Lab Chemist- Compound testing Batch Release",
        "NSQF Level": "4"
    },
    {
        "Sl No": 89,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0314",
        "Job Role Name": "Lab Chemist - Cured Compound Testing",
        "NSQF Level": "4"
    },
    {
        "Sl No": 90,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0506",
        "Job Role Name": "Scientific Medical Writer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 91,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q4104",
        "Job Role Name": "Telecom Tower/Bay Installation Supervisor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 92,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5901",
        "Job Role Name": "Assistant Catering Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 93,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0701",
        "Job Role Name": "Analyst",
        "NSQF Level": "7"
    },
    {
        "Sl No": 94,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0413",
        "Job Role Name": "Haulage Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 95,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0207",
        "Job Role Name": "Housekeeping Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 96,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4402",
        "Job Role Name": "Tour Escort",
        "NSQF Level": "4"
    },
    {
        "Sl No": 97,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q0701",
        "Job Role Name": "X-Ray Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 98,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2302",
        "Job Role Name": "Telecom Board Bring-Up Engineer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 99,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q3303",
        "Job Role Name": "Kitchen Helper",
        "NSQF Level": "2"
    },
    {
        "Sl No": 100,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q1501",
        "Job Role Name": "Embedded Software Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 101,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4901",
        "Job Role Name": "Test Engineer - Software",
        "NSQF Level": "7"
    },
    {
        "Sl No": 102,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1415",
        "Job Role Name": "Clutch Specialist",
        "NSQF Level": "Level 4"
    },
    {
        "Sl No": 103,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2105",
        "Job Role Name": "Warehouse Binner",
        "NSQF Level": "3"
    },
    {
        "Sl No": 104,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q2801",
        "Job Role Name": "Blood Bank Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 105,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q0803",
        "Job Role Name": "Glazing operator (Ceramics)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 106,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0928",
        "Job Role Name": "Architect Identity and Access Management",
        "NSQF Level": "8"
    },
    {
        "Sl No": 107,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5709",
        "Job Role Name": "Facility Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 108,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0502",
        "Job Role Name": "User Interface (UI) Developer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 109,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3024",
        "Job Role Name": "Courier Pick-up Executive",
        "NSQF Level": "3"
    },
    {
        "Sl No": 110,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0419",
        "Job Role Name": "Timber Man",
        "NSQF Level": "4"
    },
    {
        "Sl No": 111,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6208",
        "Job Role Name": "Telecom Network Security Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 112,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1408",
        "Job Role Name": "Automotive Electrician Level 4",
        "NSQF Level": "4"
    },
    {
        "Sl No": 113,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0440",
        "Job Role Name": "Long Wall Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 114,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0302",
        "Job Role Name": "Bartender",
        "NSQF Level": "5"
    },
    {
        "Sl No": 115,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0403",
        "Job Role Name": "Sous Chef",
        "NSQF Level": "7"
    },
    {
        "Sl No": 116,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4405",
        "Job Role Name": "Tour Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 117,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q6201",
        "Job Role Name": "Intellectual Property Executive",
        "NSQF Level": "7"
    },
    {
        "Sl No": 118,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0438",
        "Job Role Name": "Mechatronics In-Charge",
        "NSQF Level": "4"
    },
    {
        "Sl No": 119,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0106",
        "Job Role Name": "Duty Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 120,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q2701",
        "Job Role Name": "Dialysis Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 121,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5707",
        "Job Role Name": "Assistant Facility Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 122,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4304",
        "Job Role Name": "Team Leader (Travel)",
        "NSQF Level": "6"
    },
    {
        "Sl No": 123,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0308",
        "Job Role Name": "Quality Control Chemist-Microbiology",
        "NSQF Level": "5"
    },
    {
        "Sl No": 124,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1402",
        "Job Role Name": "Automotive Service Technician Level 4",
        "NSQF Level": "4"
    },
    {
        "Sl No": 125,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1406",
        "Job Role Name": "Repair Painter Auto body L 4",
        "NSQF Level": "4"
    },
    {
        "Sl No": 126,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0201",
        "Job Role Name": "Mazdoor / Helper",
        "NSQF Level": "1"
    },
    {
        "Sl No": 127,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0418",
        "Job Role Name": "Sampler",
        "NSQF Level": "3"
    },
    {
        "Sl No": 128,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0108",
        "Job Role Name": "Guest Relations Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 129,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q2304",
        "Job Role Name": "Loan Processing Officer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 130,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0302",
        "Job Role Name": "Quality Assurance Chemist",
        "NSQF Level": "5"
    },
    {
        "Sl No": 131,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0504",
        "Job Role Name": "Regulatory Medical Writer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 132,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0905",
        "Job Role Name": "Analyst Endpoint Security",
        "NSQF Level": "7"
    },
    {
        "Sl No": 133,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q1110",
        "Job Role Name": "Loader/Unloader",
        "NSQF Level": "2"
    },
    {
        "Sl No": 134,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0435",
        "Job Role Name": "Strata Monitoring Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 135,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0208",
        "Job Role Name": "Housekeeping Executive",
        "NSQF Level": "5"
    },
    {
        "Sl No": 136,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q0401",
        "Job Role Name": "Moulder (Ceramics)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 137,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q0301",
        "Job Role Name": "Medical Laboratory Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 138,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0917",
        "Job Role Name": "Consultant Network Security",
        "NSQF Level": "8"
    },
    {
        "Sl No": 139,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q0203",
        "Job Role Name": "Territory Sales Manager (Prepaid)",
        "NSQF Level": "7"
    },
    {
        "Sl No": 140,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6210",
        "Job Role Name": "Telecom Technician - IOT Devices/Systems",
        "NSQF Level": "4"
    },
    {
        "Sl No": 141,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q5305",
        "Job Role Name": "Manual Insertion Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 142,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4201",
        "Job Role Name": "Transport Coordinator",
        "NSQF Level": "5"
    },
    {
        "Sl No": 143,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0216",
        "Job Role Name": "Manufacturing Assistant \u2013 Life Sciences",
        "NSQF Level": "2"
    },
    {
        "Sl No": 144,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0201",
        "Job Role Name": "Application Maintenance Engineer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 145,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1501",
        "Job Role Name": "Spare parts Operations Executive Level 3",
        "NSQF Level": "3"
    },
    {
        "Sl No": 146,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q2908",
        "Job Role Name": "Hammering artisan",
        "NSQF Level": "2"
    },
    {
        "Sl No": 147,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0433",
        "Job Role Name": "HEMM Mechanic",
        "NSQF Level": "4"
    },
    {
        "Sl No": 148,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0201",
        "Job Role Name": "Housekeeping Supervisor",
        "NSQF Level": "6"
    },
    {
        "Sl No": 149,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5802",
        "Job Role Name": "Water Tank Cleaner",
        "NSQF Level": "4"
    },
    {
        "Sl No": 150,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q0501",
        "Job Role Name": "Jigger Operator (Ceramics)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 151,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0217",
        "Job Role Name": "Packaging Assistant \u2013 Life Sciences",
        "NSQF Level": "2"
    },
    {
        "Sl No": 152,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2501",
        "Job Role Name": "Telecom Surface Mount Technology (SMT) Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 153,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q7001",
        "Job Role Name": "Test Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 154,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4202",
        "Job Role Name": "Engineer- Trainee",
        "NSQF Level": "7"
    },
    {
        "Sl No": 155,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4301",
        "Job Role Name": "Design Engineer - PMS",
        "NSQF Level": "7"
    },
    {
        "Sl No": 156,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0104",
        "Job Role Name": "Bell Boy",
        "NSQF Level": "4"
    },
    {
        "Sl No": 157,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0205",
        "Job Role Name": "Laundry Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 158,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4501",
        "Job Role Name": "Heritage Tour Guide",
        "NSQF Level": "4"
    },
    {
        "Sl No": 159,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q5101",
        "Job Role Name": "Technical Support Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 160,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1003",
        "Job Role Name": "Sales Consultant (Pre-owned Vehicles)",
        "NSQF Level": "level 6"
    },
    {
        "Sl No": 161,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1405",
        "Job Role Name": "Auto Body Technician Level 4",
        "NSQF Level": "4"
    },
    {
        "Sl No": 162,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0411",
        "Job Role Name": "Dewatering Pump Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 163,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0421",
        "Job Role Name": "Ventilation Adequacy Checker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 164,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0305",
        "Job Role Name": "Outlet Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 165,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0504",
        "Job Role Name": "Tyre Building Operator : Off the Road Tyreces Helpd",
        "NSQF Level": "4"
    },
    {
        "Sl No": 166,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0503",
        "Job Role Name": "Tyre Building Operator: Solid Tyre",
        "NSQF Level": "4"
    },
    {
        "Sl No": 167,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1103",
        "Job Role Name": "Slitting Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 168,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1604",
        "Job Role Name": "Rubber Product Assembler",
        "NSQF Level": "3"
    },
    {
        "Sl No": 169,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0622",
        "Job Role Name": "Extruder Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 170,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0416",
        "Job Role Name": "Quality Control Inspector-Statistical Process Control",
        "NSQF Level": "5"
    },
    {
        "Sl No": 171,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0418",
        "Job Role Name": "Quality Control Inspector-Dimension Check",
        "NSQF Level": "5"
    },
    {
        "Sl No": 172,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0519",
        "Job Role Name": "Tyre building operator-passenger vehicles",
        "NSQF Level": "4"
    },
    {
        "Sl No": 173,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0602",
        "Job Role Name": "Latex Thread Extrusion Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 174,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1605",
        "Job Role Name": "Warehouse Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 175,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1903",
        "Job Role Name": "Tyre Tread Preparation and Building Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 176,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q2303",
        "Job Role Name": "Designer CAD",
        "NSQF Level": "4"
    },
    {
        "Sl No": 177,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q8701",
        "Job Role Name": "Diabetes Educator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 178,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q1105",
        "Job Role Name": "Mechanic (Electrical/ Electronics/Instrumentation)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 179,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q0301",
        "Job Role Name": "Drum Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 180,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q1001",
        "Job Role Name": "Fitter Electrical Assembly",
        "NSQF Level": "3"
    },
    {
        "Sl No": 181,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2104",
        "Job Role Name": "Pre-refining Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 182,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6303",
        "Job Role Name": "Executive Procurement-Ribbed smoked rubber Trading",
        "NSQF Level": "4"
    },
    {
        "Sl No": 183,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q4609",
        "Job Role Name": "Installation Technician Computing And Peripherals",
        "NSQF Level": "3"
    },
    {
        "Sl No": 184,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5401",
        "Job Role Name": "Pharmacy Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 185,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2211",
        "Job Role Name": "CRM Domestic Non-Voice",
        "NSQF Level": "4"
    },
    {
        "Sl No": 186,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0502",
        "Job Role Name": "Bicycle/Rickshaw Tyre Building Operator - TBMHel",
        "NSQF Level": "4"
    },
    {
        "Sl No": 187,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1706",
        "Job Role Name": "Continuous Foaming Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 188,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2209",
        "Job Role Name": "Pre & Post Tyre Moulding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 189,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3201",
        "Job Role Name": "Rubber Product Finishing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 190,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6125",
        "Job Role Name": "Grader (Ribbed smoked sheet Trading)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 191,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5102",
        "Job Role Name": "Home Health Aide",
        "NSQF Level": "4"
    },
    {
        "Sl No": 192,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q1102",
        "Job Role Name": "Fitter Instrumentation",
        "NSQF Level": "3"
    },
    {
        "Sl No": 193,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0521",
        "Job Role Name": "Tyre building Operator -Commercial Vehicles",
        "NSQF Level": "4"
    },
    {
        "Sl No": 194,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0404",
        "Job Role Name": "Quality Controller-Technically Specified Rubber",
        "NSQF Level": "5"
    },
    {
        "Sl No": 195,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0624",
        "Job Role Name": "Quality Control Inspector- Extrusion",
        "NSQF Level": "5"
    },
    {
        "Sl No": 196,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1705",
        "Job Role Name": "Planetary Mixer Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 197,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2006",
        "Job Role Name": "Tyre Uniformity Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 198,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2101",
        "Job Role Name": "Autoclave Operator Rubber Reclaim",
        "NSQF Level": "4"
    },
    {
        "Sl No": 199,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0202",
        "Job Role Name": "Assistant Bar Bender and Steel Fixer",
        "NSQF Level": "2"
    },
    {
        "Sl No": 200,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q7302",
        "Job Role Name": "Wireman Control Panel",
        "NSQF Level": "4"
    },
    {
        "Sl No": 201,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1001",
        "Job Role Name": "Dip Solution Preparation Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 202,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1105",
        "Job Role Name": "Stock-Component-Bead Preparation Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 203,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2001",
        "Job Role Name": "Tyre Fitter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 204,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0102",
        "Job Role Name": "In-line Checker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 205,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q4701",
        "Job Role Name": "IT Coordinator In School",
        "NSQF Level": "3"
    },
    {
        "Sl No": 206,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0910",
        "Job Role Name": "Iron & Steel- Plasma Cutter: Manual",
        "NSQF Level": "4"
    },
    {
        "Sl No": 207,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q0701",
        "Job Role Name": "Post Tanning Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 208,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0832",
        "Job Role Name": "Senior Rubber Technician",
        "NSQF Level": "6"
    },
    {
        "Sl No": 209,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1202",
        "Job Role Name": "Building Operator: Converyor Belts",
        "NSQF Level": "4"
    },
    {
        "Sl No": 210,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1203",
        "Job Role Name": "Building Operator: V Belt for Transmission",
        "NSQF Level": "4"
    },
    {
        "Sl No": 211,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2105",
        "Job Role Name": "Refining Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 212,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3602",
        "Job Role Name": "Tyre Balancing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 213,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1947",
        "Job Role Name": "Self Employed Tailor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 214,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q7201",
        "Job Role Name": "Field Technician Ups And Inverter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 215,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q2902",
        "Job Role Name": "Engraving Artisan (Metal Handicrafts)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 216,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q8704",
        "Job Role Name": "Bamboo Basket Maker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 217,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q2301",
        "Job Role Name": "Emergency Medical Technician-Basic",
        "NSQF Level": "4"
    },
    {
        "Sl No": 218,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0104",
        "Job Role Name": "Junior Excavator Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 219,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0110",
        "Job Role Name": "Domestic IT Helpdesk Attendant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 220,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4101",
        "Job Role Name": "Management Trainee - Marketing",
        "NSQF Level": "8"
    },
    {
        "Sl No": 221,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1702",
        "Job Role Name": "Latex Compounder",
        "NSQF Level": "4"
    },
    {
        "Sl No": 222,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1703",
        "Job Role Name": "Latex Compounding Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 223,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1707",
        "Job Role Name": "Coagulant Bath Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 224,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2102",
        "Job Role Name": "Cracker Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 225,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2301",
        "Job Role Name": "Lab Chemist-Rubber",
        "NSQF Level": "4"
    },
    {
        "Sl No": 226,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6202",
        "Job Role Name": "Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 227,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6302",
        "Job Role Name": "Market Analyst cum Supervisior (Ribbed smoked sheet Trading)",
        "NSQF Level": "6"
    },
    {
        "Sl No": 228,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0106",
        "Job Role Name": "Compactor Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 229,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0403",
        "Job Role Name": "Manager QA (CENEX)",
        "NSQF Level": "6"
    },
    {
        "Sl No": 230,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0402",
        "Job Role Name": "QA Technician (Latex)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 231,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0520",
        "Job Role Name": "Radial building operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 232,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1002",
        "Job Role Name": "Synthetic Cord Dipping Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 233,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1101",
        "Job Role Name": "Ply Cutting Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 234,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1201",
        "Job Role Name": "Building Operator: Hoses",
        "NSQF Level": "4"
    },
    {
        "Sl No": 235,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2003",
        "Job Role Name": "Tyre Wheel Balancing and Alignment Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 236,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3104",
        "Job Role Name": "Assembling & Curing Operator-Footwear & Sports Good",
        "NSQF Level": "4"
    },
    {
        "Sl No": 237,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0602",
        "Job Role Name": "Assistant Electrician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 238,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0201",
        "Job Role Name": "Supervisor (Plant & Machinery)",
        "NSQF Level": "7"
    },
    {
        "Sl No": 239,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q0401",
        "Job Role Name": "Splitting and Sammying Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 240,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0401",
        "Job Role Name": "QA Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 241,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1607",
        "Job Role Name": "Foam Wrapping Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 242,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0503",
        "Job Role Name": "Construction Painter & Decorator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 243,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5101",
        "Job Role Name": "General Duty Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 244,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0105",
        "Job Role Name": "Wheel Loader Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 245,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0727",
        "Job Role Name": "Calendering Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 246,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0417",
        "Job Role Name": "Quality Control Inspector-Visual Inspection",
        "NSQF Level": "5"
    },
    {
        "Sl No": 247,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1104",
        "Job Role Name": "Bead Room Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 248,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2106",
        "Job Role Name": "Straining Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 249,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2901",
        "Job Role Name": "Rubber Adhesive Fabric Dipping Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 250,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4803",
        "Job Role Name": "Artificial Insemination Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 251,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q3101",
        "Job Role Name": "TV Repair Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 252,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q0202",
        "Job Role Name": "Office Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 253,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0502",
        "Job Role Name": "Character Designer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 254,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6301",
        "Job Role Name": "Officer (Purchase/Sale) Technically Specified Rubber",
        "NSQF Level": "4"
    },
    {
        "Sl No": 255,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0102",
        "Job Role Name": "Junior Backhoe Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 256,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2212",
        "Job Role Name": "Domestic Data Entry Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 257,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2213",
        "Job Role Name": "Domestic Biometric Data Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 258,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3023",
        "Job Role Name": "Courier Delivery Executive",
        "NSQF Level": "3"
    },
    {
        "Sl No": 259,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9707",
        "Job Role Name": "Forklift Operator (Driver)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 260,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3404",
        "Job Role Name": "SOUND EDITOR",
        "NSQF Level": "5"
    },
    {
        "Sl No": 261,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0205",
        "Job Role Name": "Bulldozer Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 262,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0601",
        "Job Role Name": "Extrusion Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 263,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1003",
        "Job Role Name": "Creel Room Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 264,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1704",
        "Job Role Name": "Dispersion Maker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 265,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1901",
        "Job Role Name": "Tyre Casing Inspection Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 266,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1902",
        "Job Role Name": "Tyre Casing Buffing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 267,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0301",
        "Job Role Name": "Sewing Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 268,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5301",
        "Job Role Name": "Bee-Keeper",
        "NSQF Level": "4"
    },
    {
        "Sl No": 269,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0115",
        "Job Role Name": "Junior Hot Mix Plant Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 270,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0121",
        "Job Role Name": "Junior Paver Operator/Screedman",
        "NSQF Level": "3"
    },
    {
        "Sl No": 271,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q1104",
        "Job Role Name": "Junior Mechanic (Hydraulic)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 272,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2210",
        "Job Role Name": "CRM Domestic Voice",
        "NSQF Level": "4"
    },
    {
        "Sl No": 273,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0701",
        "Job Role Name": "Animator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 274,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0730",
        "Job Role Name": "Quality Control Inspector -Calendering",
        "NSQF Level": "5"
    },
    {
        "Sl No": 275,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1601",
        "Job Role Name": "Packaging Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 276,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1606",
        "Job Role Name": "Sorting/Packing Operator (Latex)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 277,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2201",
        "Job Role Name": "Rubber Curing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 278,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6201",
        "Job Role Name": "Saw Mill Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 279,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q2802",
        "Job Role Name": "Stamping Operator (Metal Handicrafts)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 280,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q1102",
        "Job Role Name": "Junior Mechanic (Engine)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 281,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1701",
        "Job Role Name": "Emulsion Maker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 282,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1802",
        "Job Role Name": "Stripping Unit Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 283,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6203",
        "Job Role Name": "Furniture Assembler",
        "NSQF Level": "3"
    },
    {
        "Sl No": 284,
        "SSC name": "Domestic Workers Sector Skill Council",
        "QP Code": "DWC/Q0201",
        "Job Role Name": "Child Caretaker (Non Clinical)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 285,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q0603",
        "Job Role Name": "Goldsmith: Component Maker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 286,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0508",
        "Job Role Name": "Junior Software Developer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 287,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1801",
        "Job Role Name": "Dipping Plant Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 288,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1905",
        "Job Role Name": "Final Inspection Operator (Retreaded Tyre)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 289,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3403",
        "Job Role Name": "Rubber Foaming Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 290,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6115",
        "Job Role Name": "Manager Rubber Sheeting",
        "NSQF Level": "6"
    },
    {
        "Sl No": 291,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0305",
        "Job Role Name": "Sewing Machine Operator - Knits",
        "NSQF Level": "4"
    },
    {
        "Sl No": 292,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q8601",
        "Job Role Name": "Front Line Health Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 293,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0701",
        "Job Role Name": "Calendaring Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 294,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1102",
        "Job Role Name": "Wire Cutting Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 295,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1602",
        "Job Role Name": "Storage Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 296,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1603",
        "Job Role Name": "Dispatch Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 297,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2203",
        "Job Role Name": "Solid Tyre Moulding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 298,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0501",
        "Job Role Name": "Helper Construction Painter",
        "NSQF Level": "1"
    },
    {
        "Sl No": 299,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q5301",
        "Job Role Name": "Research Associate",
        "NSQF Level": "8"
    },
    {
        "Sl No": 300,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q4201",
        "Job Role Name": "Product Design Engineer Mechanical",
        "NSQF Level": "7"
    },
    {
        "Sl No": 301,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1801",
        "Job Role Name": "Make-Up Artist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 302,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0416",
        "Job Role Name": "Mine Electrician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 303,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1401",
        "Job Role Name": "Editor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 304,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0207",
        "Job Role Name": "Injection Moulding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 305,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0902",
        "Job Role Name": "Conveyor Operation & Maintenance",
        "NSQF Level": "3"
    },
    {
        "Sl No": 306,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5102",
        "Job Role Name": "Continuous Bleaching Range Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 307,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1802",
        "Job Role Name": "Hairdresser",
        "NSQF Level": "4"
    },
    {
        "Sl No": 308,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2601",
        "Job Role Name": "Rubber Extruder Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 309,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6103",
        "Job Role Name": "Latex Harvest Technician (Tapper)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 310,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0501",
        "Job Role Name": "Bicycle/Rickshaw Tyre Building Operator - Monoband",
        "NSQF Level": "4"
    },
    {
        "Sl No": 311,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3701",
        "Job Role Name": "Whole Tyre Reclaim Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 312,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0604",
        "Job Role Name": "Distributor Salesman",
        "NSQF Level": "4"
    },
    {
        "Sl No": 313,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0102",
        "Job Role Name": "Airline High Lift Truck Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 314,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0302",
        "Job Role Name": "Airline Reservation Agent",
        "NSQF Level": "4"
    },
    {
        "Sl No": 315,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q4102",
        "Job Role Name": "Airport Fire Prevention Crew",
        "NSQF Level": "4"
    },
    {
        "Sl No": 316,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q2003",
        "Job Role Name": "Composite Repair Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 317,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q2006",
        "Job Role Name": "Propeller Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 318,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q4104",
        "Job Role Name": "Airport Wildlife Management Crew",
        "NSQF Level": "4"
    },
    {
        "Sl No": 319,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1401",
        "Job Role Name": "Automotive Service Technician Level 3",
        "NSQF Level": "3"
    },
    {
        "Sl No": 320,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0502",
        "Job Role Name": "Assistant Construction Painter & Decorator",
        "NSQF Level": "2"
    },
    {
        "Sl No": 321,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0802",
        "Job Role Name": "Airlines Ground Support Equipment Mechanic",
        "NSQF Level": "4"
    },
    {
        "Sl No": 322,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0609",
        "Job Role Name": "Airline Network Planning Analyst",
        "NSQF Level": "4"
    },
    {
        "Sl No": 323,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1001",
        "Job Role Name": "Hand Embroiderer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 324,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0704",
        "Job Role Name": "Airline Forklift Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 325,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1003",
        "Job Role Name": "Greenhouse Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 326,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7102",
        "Job Role Name": "Seed Processing Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 327,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0401",
        "Job Role Name": "Pressman",
        "NSQF Level": "4"
    },
    {
        "Sl No": 328,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0610",
        "Job Role Name": "Airline Senior Unit Load Device (ULD) staff",
        "NSQF Level": "4"
    },
    {
        "Sl No": 329,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0701",
        "Job Role Name": "Floriculturist-Open Cultivation",
        "NSQF Level": "4"
    },
    {
        "Sl No": 330,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0702",
        "Job Role Name": "Airline Pushback Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 331,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0801",
        "Job Role Name": "Airline Technical Publication Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 332,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0801",
        "Job Role Name": "Gardener",
        "NSQF Level": "4"
    },
    {
        "Sl No": 333,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4904",
        "Job Role Name": "Aquaculture Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 334,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1601",
        "Job Role Name": "Export Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 335,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1810",
        "Job Role Name": "Washing Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 336,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4401",
        "Job Role Name": "Hatchery Incharge-Poultry",
        "NSQF Level": "5"
    },
    {
        "Sl No": 337,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0601",
        "Job Role Name": "Helper Electrician",
        "NSQF Level": "2"
    },
    {
        "Sl No": 338,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0902",
        "Job Role Name": "Surveyor",
        "NSQF Level": "6"
    },
    {
        "Sl No": 339,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q2002",
        "Job Role Name": "Aircraft Instrument Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 340,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4804",
        "Job Role Name": "Animal Health Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 341,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0702",
        "Job Role Name": "Floriculturist-Protected Cultivation",
        "NSQF Level": "4"
    },
    {
        "Sl No": 342,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q2101",
        "Job Role Name": "Production Supervisor Sewing",
        "NSQF Level": "5"
    },
    {
        "Sl No": 343,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0601",
        "Job Role Name": "Airline Security Executive",
        "NSQF Level": "3"
    },
    {
        "Sl No": 344,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4101",
        "Job Role Name": "Dairy Farmer/Entrepreneur",
        "NSQF Level": "4"
    },
    {
        "Sl No": 345,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q4302",
        "Job Role Name": "Airport Cargo Operations Assistant(Options: Airside Vehicle Operator)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 346,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0606",
        "Job Role Name": "Airline First Officer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 347,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0703",
        "Job Role Name": "Airline Ground Support Equipment Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 348,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q4301",
        "Job Role Name": "Airport Unit Load Device (ULD) Staff(Options: Airside Vehicle Operator)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 349,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q2004",
        "Job Role Name": "Helicopter Transmission Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 350,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q2101",
        "Job Role Name": "Technical Services Engineer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 351,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q2007",
        "Job Role Name": "FOL storage and control Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 352,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q4501",
        "Job Role Name": "Airport X Ray Qualified Staff",
        "NSQF Level": "4"
    },
    {
        "Sl No": 353,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1407",
        "Job Role Name": "Packer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 354,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0301",
        "Job Role Name": "Helper Shuttering Carpenter",
        "NSQF Level": "1"
    },
    {
        "Sl No": 355,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1001",
        "Job Role Name": "Assistant Pavement Layer",
        "NSQF Level": "2"
    },
    {
        "Sl No": 356,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4402",
        "Job Role Name": "Hatchery Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 357,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0305",
        "Job Role Name": "Scaffolder - System",
        "NSQF Level": "4"
    },
    {
        "Sl No": 358,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0314",
        "Job Role Name": "Assistant Scaffolder -System",
        "NSQF Level": "2"
    },
    {
        "Sl No": 359,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1107",
        "Job Role Name": "False Ceiling & Dry Wall Installer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 360,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0304",
        "Job Role Name": "Shuttering Carpenter - System",
        "NSQF Level": "4"
    },
    {
        "Sl No": 361,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0602",
        "Job Role Name": "Airline Ramp Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 362,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0608",
        "Job Role Name": "Airline Revenue Management Analyst",
        "NSQF Level": "4"
    },
    {
        "Sl No": 363,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1002",
        "Job Role Name": "Micro-Irrigation Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 364,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1201",
        "Job Role Name": "Organic Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 365,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7101",
        "Job Role Name": "Quality Seed Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 366,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1001",
        "Job Role Name": "Sales Consultant Level 4",
        "NSQF Level": "4"
    },
    {
        "Sl No": 367,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q2001",
        "Job Role Name": "Sales Consultant (Automotive Finance)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 368,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1252",
        "Job Role Name": "Construction Welder MIG/TIG/SMAW",
        "NSQF Level": "4"
    },
    {
        "Sl No": 369,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q5005",
        "Job Role Name": "Baking Technician/Operative",
        "NSQF Level": "4"
    },
    {
        "Sl No": 370,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q3501",
        "Job Role Name": "Assembly Operator - RAC",
        "NSQF Level": "4"
    },
    {
        "Sl No": 371,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q2401",
        "Job Role Name": "Skiving Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 372,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1402",
        "Job Role Name": "Supervisor - Site EHS",
        "NSQF Level": "6"
    },
    {
        "Sl No": 373,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q0103",
        "Job Role Name": "Solar PV Installer - Civil",
        "NSQF Level": "4"
    },
    {
        "Sl No": 374,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0120",
        "Job Role Name": "Paver Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 375,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2303",
        "Job Role Name": "Warehouse Packer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 376,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0105",
        "Job Role Name": "Retail Team Leader",
        "NSQF Level": "5"
    },
    {
        "Sl No": 377,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q7201",
        "Job Role Name": "Security Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 378,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0403",
        "Job Role Name": "Iron & Steel - Dumper Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 379,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q0101",
        "Job Role Name": "Solar PV Installer (Suryamitra)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 380,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q0103",
        "Job Role Name": "Senior Lineman- Distribution",
        "NSQF Level": "5"
    },
    {
        "Sl No": 381,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q0801",
        "Job Role Name": "Buffing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 382,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0101",
        "Job Role Name": "Mill Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 383,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q2701",
        "Job Role Name": "Lasting Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 384,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0108",
        "Job Role Name": "Material Handling and Storage Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 385,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3702",
        "Job Role Name": "Rubber Product Reclaim Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 386,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q0604",
        "Job Role Name": "Goldsmith: Frame Maker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 387,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q2301",
        "Job Role Name": "Hand Sketch Designer (Basic)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 388,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0107",
        "Job Role Name": "Concrete Pump Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 389,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q0803",
        "Job Role Name": "Finishing Operator",
        "NSQF Level": "2"
    },
    {
        "Sl No": 390,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q3301",
        "Job Role Name": "Helper Upper Making",
        "NSQF Level": "2"
    },
    {
        "Sl No": 391,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q1121",
        "Job Role Name": "Consignment Tracking Executive",
        "NSQF Level": "3"
    },
    {
        "Sl No": 392,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0304",
        "Job Role Name": "Mechanic / Fitter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 393,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0603",
        "Job Role Name": "Flight Dispatcher",
        "NSQF Level": "5"
    },
    {
        "Sl No": 394,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1251",
        "Job Role Name": "Tack Welder",
        "NSQF Level": "3"
    },
    {
        "Sl No": 395,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q3601",
        "Job Role Name": "Assorter(Basic)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 396,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0116",
        "Job Role Name": "Batching Plant Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 397,
        "SSC name": "Sports, Physical Education, Fitness and Leisure Sector Skill Council",
        "QP Code": "SPF/Q1102",
        "Job Role Name": "Fitness Trainer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 398,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0301",
        "Job Role Name": "Airline Customer Service Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 399,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q2602",
        "Job Role Name": "Wax Piece Maker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 400,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1103",
        "Job Role Name": "Assistant False Ceiling and Drywall Installer",
        "NSQF Level": "2"
    },
    {
        "Sl No": 401,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1401",
        "Job Role Name": "EHS Steward",
        "NSQF Level": "4"
    },
    {
        "Sl No": 402,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q2601",
        "Job Role Name": "Wax Tree Maker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 403,
        "SSC name": "Domestic Workers Sector Skill Council",
        "QP Code": "DWC/Q0801",
        "Job Role Name": "Elderly Caretaker (Non Clinical)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 404,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q0102",
        "Job Role Name": "Pickle Making Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 405,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q0802",
        "Job Role Name": "Setter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 406,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q3001",
        "Job Role Name": "Jewellery Polisher",
        "NSQF Level": "3"
    },
    {
        "Sl No": 407,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0108",
        "Job Role Name": "Hydra Crane Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 408,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q1201",
        "Job Role Name": "Supervisor Maintenance (Infrastructure Equipment)",
        "NSQF Level": "7"
    },
    {
        "Sl No": 409,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q0902",
        "Job Role Name": "Helper- Dry Operations",
        "NSQF Level": "2"
    },
    {
        "Sl No": 410,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q0201",
        "Job Role Name": "Secretary",
        "NSQF Level": "4"
    },
    {
        "Sl No": 411,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0428",
        "Job Role Name": "Mining Shot Firer or Blaster",
        "NSQF Level": "4"
    },
    {
        "Sl No": 412,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q6701",
        "Job Role Name": "Gemstone Polisher",
        "NSQF Level": "3"
    },
    {
        "Sl No": 413,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q6704",
        "Job Role Name": "Gemstone Facet Maker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 414,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0118",
        "Job Role Name": "Transit Mixer Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 415,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0905",
        "Job Role Name": "Fitter : Levelling, Alignment & Balancing",
        "NSQF Level": "3"
    },
    {
        "Sl No": 416,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q8502",
        "Job Role Name": "Jewellery Appraiser and Valuer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 417,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q3001",
        "Job Role Name": "Vision Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 418,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0201",
        "Job Role Name": "Internal Mixer Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 419,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0831",
        "Job Role Name": "Junior Rubber Technician/Technical Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 420,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0901",
        "Job Role Name": "Assistant Surveyor",
        "NSQF Level": "2"
    },
    {
        "Sl No": 421,
        "SSC name": "Domestic Workers Sector Skill Council",
        "QP Code": "DWC/Q0101",
        "Job Role Name": "Housekeeper cum Cook",
        "NSQF Level": "3"
    },
    {
        "Sl No": 422,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1501",
        "Job Role Name": "Store Assistant -Construction",
        "NSQF Level": "2"
    },
    {
        "Sl No": 423,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0704",
        "Job Role Name": "Manual Packaging & Marking Operator",
        "NSQF Level": "2"
    },
    {
        "Sl No": 424,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q6003",
        "Job Role Name": "Assistant Technician -Street Light Installation & Maintenance",
        "NSQF Level": "3"
    },
    {
        "Sl No": 425,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0103",
        "Job Role Name": "Retail Trainee Associate",
        "NSQF Level": "3"
    },
    {
        "Sl No": 426,
        "SSC name": "Domestic Workers Sector Skill Council",
        "QP Code": "DWC/Q0102",
        "Job Role Name": "General Housekeeper",
        "NSQF Level": "3"
    },
    {
        "Sl No": 427,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q5002",
        "Job Role Name": "Craft Baker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 428,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0111",
        "Job Role Name": "Junior Operator Crane",
        "NSQF Level": "3"
    },
    {
        "Sl No": 429,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0101",
        "Job Role Name": "Backhoe Loader Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 430,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q2603",
        "Job Role Name": "Rubber Mould Maker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 431,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q2301",
        "Job Role Name": "Cutter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 432,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q2601",
        "Job Role Name": "Pre-Assembly Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 433,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3035",
        "Job Role Name": "Key Consignor Executive",
        "NSQF Level": "5"
    },
    {
        "Sl No": 434,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3504",
        "Job Role Name": "Roto Artist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 435,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q7101",
        "Job Role Name": "Unarmed Security Guard",
        "NSQF Level": "4"
    },
    {
        "Sl No": 436,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q4502",
        "Job Role Name": "Auto Bruter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 437,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q2302",
        "Job Role Name": "Design Merchandiser",
        "NSQF Level": "6"
    },
    {
        "Sl No": 438,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q0804",
        "Job Role Name": "HelperFinishing Operations",
        "NSQF Level": "2"
    },
    {
        "Sl No": 439,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q2501",
        "Job Role Name": "Stitching Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 440,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0208",
        "Job Role Name": "Loader Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 441,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0437",
        "Job Role Name": "Safety Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 442,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q3302",
        "Job Role Name": "Helper Bottom Making",
        "NSQF Level": "2"
    },
    {
        "Sl No": 443,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q1122",
        "Job Role Name": "Documentation Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 444,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2102",
        "Job Role Name": "Warehouse Picker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 445,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2307",
        "Job Role Name": "Warehouse Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 446,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0104",
        "Job Role Name": "Retail Sales Associate",
        "NSQF Level": "4"
    },
    {
        "Sl No": 447,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0210",
        "Job Role Name": "Autoclave Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 448,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3601",
        "Job Role Name": "Tyre Fitter-Servicing and Maintenance",
        "NSQF Level": "4"
    },
    {
        "Sl No": 449,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0211",
        "Job Role Name": "Pneumatic Tyre Moulding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 450,
        "SSC name": "Sports, Physical Education, Fitness and Leisure Sector Skill Council",
        "QP Code": "SPF/Q1103",
        "Job Role Name": "Sports Masseur",
        "NSQF Level": "4"
    },
    {
        "Sl No": 451,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0604",
        "Job Role Name": "Airline Flight Load Controller",
        "NSQF Level": "5"
    },
    {
        "Sl No": 452,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q3103",
        "Job Role Name": "Metal Setter (Basic)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 453,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q1701",
        "Job Role Name": "Wax Setter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 454,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q0102",
        "Job Role Name": "Solar PV Installer - Electrical",
        "NSQF Level": "4"
    },
    {
        "Sl No": 455,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0110",
        "Job Role Name": "Crawler Crane Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 456,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3028",
        "Job Role Name": "Lead Courier",
        "NSQF Level": "5"
    },
    {
        "Sl No": 457,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6005",
        "Job Role Name": "Rubber Nursery Worker-General",
        "NSQF Level": "4"
    },
    {
        "Sl No": 458,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0104",
        "Job Role Name": "Airline Baggage Handler",
        "NSQF Level": "3"
    },
    {
        "Sl No": 459,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q6602",
        "Job Role Name": "Wastewater Treatment Plant Helper",
        "NSQF Level": "3"
    },
    {
        "Sl No": 460,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q0901",
        "Job Role Name": "Wet Operations (Multiskilled)",
        "NSQF Level": "2"
    },
    {
        "Sl No": 461,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q1120",
        "Job Role Name": "Consignment Booking Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 462,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0205",
        "Job Role Name": "Compression Moulding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 463,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q7102",
        "Job Role Name": "Armed Security Guard",
        "NSQF Level": "4"
    },
    {
        "Sl No": 464,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0109",
        "Job Role Name": "Tyre Mounted Crane Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 465,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q5412",
        "Job Role Name": "Handloom Weaver (Carpets)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 466,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0114",
        "Job Role Name": "Hot Mix Plant Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 467,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0213",
        "Job Role Name": "Fitter Mechanical - Life Sciences",
        "NSQF Level": "3"
    },
    {
        "Sl No": 468,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2108",
        "Job Role Name": "Inventory Clerk",
        "NSQF Level": "3"
    },
    {
        "Sl No": 469,
        "SSC name": "Aerospace and Aviation Sector Skill Council",
        "QP Code": "AAS/Q0103",
        "Job Role Name": "Airline Cargo Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 470,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q0605",
        "Job Role Name": "Area Parts Manager",
        "NSQF Level": "5"
    },
    {
        "Sl No": 471,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9710",
        "Job Role Name": "2W- Delivery Associate",
        "NSQF Level": "Level 3"
    },
    {
        "Sl No": 472,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1111",
        "Job Role Name": "Agriculture Machinery Repair and Maintenance Service Provider",
        "NSQF Level": "5"
    },
    {
        "Sl No": 473,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6200",
        "Job Role Name": "BSS Support Engineer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 474,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q0101",
        "Job Role Name": "Territory Sales Manager (Retail)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 475,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9711",
        "Job Role Name": "Chauffeur L5",
        "NSQF Level": "5"
    },
    {
        "Sl No": 476,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q2702",
        "Job Role Name": "Trainee Chef",
        "NSQF Level": "3"
    },
    {
        "Sl No": 477,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0907",
        "Job Role Name": "Analyst Compliance Audit",
        "NSQF Level": "7"
    },
    {
        "Sl No": 478,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0509",
        "Job Role Name": "Master Trainer for Junior Software Developer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 479,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6205",
        "Job Role Name": "ICT Engineer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 480,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q0203",
        "Job Role Name": "Commercial Executive / Officer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 481,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q0901",
        "Job Role Name": "Accounts Executive - Accounts Payable and Receivable",
        "NSQF Level": "4"
    },
    {
        "Sl No": 482,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0922",
        "Job Role Name": "Forensic Specialist",
        "NSQF Level": "8"
    },
    {
        "Sl No": 483,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q4105",
        "Job Role Name": "Wireless Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 484,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3509",
        "Job Role Name": "Machining and Quality Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 485,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1107",
        "Job Role Name": "PDI Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 486,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3102",
        "Job Role Name": "Welding Technician Level 3",
        "NSQF Level": "LEVEL 3"
    },
    {
        "Sl No": 487,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6302",
        "Job Role Name": "Network Management Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 488,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7804",
        "Job Role Name": "Agri Service Input Dealer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 489,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2301",
        "Job Role Name": "Associate-Transactional F & A",
        "NSQF Level": "7"
    },
    {
        "Sl No": 490,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q1118",
        "Job Role Name": "Transport Coordinator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 491,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6100",
        "Job Role Name": "Infrastructure Engineer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 492,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6500",
        "Job Role Name": "Fault Management Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 493,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q3103",
        "Job Role Name": "Field Technician - Refrigerator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 494,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q0102",
        "Job Role Name": "Key Accounts Sales Manager",
        "NSQF Level": "5"
    },
    {
        "Sl No": 495,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3203",
        "Job Role Name": "Melting assistant /Helper",
        "NSQF Level": "2"
    },
    {
        "Sl No": 496,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0209",
        "Job Role Name": "Maintenance Supervisor/In Charge \u2013 HVAC \u2013 Life Sciences",
        "NSQF Level": "5"
    },
    {
        "Sl No": 497,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6606",
        "Job Role Name": "Watershed Engineer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 498,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6300",
        "Job Role Name": "Installation Engineer - SDH, DWDM",
        "NSQF Level": "5"
    },
    {
        "Sl No": 499,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3109",
        "Job Role Name": "Welding and Quality Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 500,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0412",
        "Job Role Name": "Gas Detector",
        "NSQF Level": "4"
    },
    {
        "Sl No": 501,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0923",
        "Job Role Name": "Security Infrastructure Specialist",
        "NSQF Level": "8"
    },
    {
        "Sl No": 502,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0802",
        "Job Role Name": "Technician Instrumentation",
        "NSQF Level": "4"
    },
    {
        "Sl No": 503,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0904",
        "Job Role Name": "Analyst Identity and Access Management",
        "NSQF Level": "7"
    },
    {
        "Sl No": 504,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q0204",
        "Job Role Name": "\"Commercial Manager (Zonal/ Regional)\"",
        "NSQF Level": "6"
    },
    {
        "Sl No": 505,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q0901",
        "Job Role Name": "Service Office Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 506,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5708",
        "Job Role Name": "Facility Management Executive",
        "NSQF Level": "6"
    },
    {
        "Sl No": 507,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2301",
        "Job Role Name": "Telecom Terminal Equipment Application Developer (Native)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 508,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1901",
        "Job Role Name": "Lathe Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 509,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q0103",
        "Job Role Name": "Regional Sales Manager",
        "NSQF Level": "Level 7"
    },
    {
        "Sl No": 510,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1701",
        "Job Role Name": "Sales Officer (Auto Components)",
        "NSQF Level": "Level 4"
    },
    {
        "Sl No": 511,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q6806",
        "Job Role Name": "Maintenance Assistant",
        "NSQF Level": "Level 2"
    },
    {
        "Sl No": 512,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0204",
        "Job Role Name": "Person handling Explosives",
        "NSQF Level": "3"
    },
    {
        "Sl No": 513,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6501",
        "Job Role Name": "Climate Change & Risk Mitigation Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 514,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6701",
        "Job Role Name": "Solar Pump Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 515,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q6101",
        "Job Role Name": "Support Engineer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 516,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6203",
        "Job Role Name": "Transmission Engineer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 517,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q4103",
        "Job Role Name": "RF Site Surveyor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 518,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q1101",
        "Job Role Name": "Sales & Pre Sales",
        "NSQF Level": "7"
    },
    {
        "Sl No": 519,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q2101",
        "Job Role Name": "Sales officer (Auto Insurance)",
        "NSQF Level": "Level 5"
    },
    {
        "Sl No": 520,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9708",
        "Job Role Name": "Driver Trainer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 521,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2117",
        "Job Role Name": "Warehouse Claims Coordinator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 522,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0909",
        "Job Role Name": "Analyst Security Operations Centre",
        "NSQF Level": "7"
    },
    {
        "Sl No": 523,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q5201",
        "Job Role Name": "Engineer - Product Lifecycle Management (PLM)",
        "NSQF Level": "7"
    },
    {
        "Sl No": 524,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q4107",
        "Job Role Name": "Outside Plant Fiber Installation, Testing & Commissioning Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 525,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6202",
        "Job Role Name": "Field Maintenance Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 526,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3101",
        "Job Role Name": "Welding Assistant",
        "NSQF Level": "2"
    },
    {
        "Sl No": 527,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q0503",
        "Job Role Name": "Product / Brand Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 528,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1007",
        "Job Role Name": "Automotive Sales Lead (Retail )",
        "NSQF Level": "7"
    },
    {
        "Sl No": 529,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q2203",
        "Job Role Name": "Front Desk Officer - Financial Institutions (Microfinance Transaction Servicing)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 530,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4203",
        "Job Role Name": "Milk Tester",
        "NSQF Level": "4"
    },
    {
        "Sl No": 531,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7105",
        "Job Role Name": "Seed Plant Production Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 532,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4202",
        "Job Role Name": "Village Level Milk Collection Centre Incharge",
        "NSQF Level": "4"
    },
    {
        "Sl No": 533,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2500",
        "Job Role Name": "Hand Soldering Technician - Telecom Board",
        "NSQF Level": "4"
    },
    {
        "Sl No": 534,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0404",
        "Job Role Name": "Telesales Executive \u2013 Life Sciences",
        "NSQF Level": "4"
    },
    {
        "Sl No": 535,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6201",
        "Job Role Name": "Core Engineer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 536,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9714",
        "Job Role Name": "Chauffeur / Taxi Driver",
        "NSQF Level": "4"
    },
    {
        "Sl No": 537,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3502",
        "Job Role Name": "Machining Assistant",
        "NSQF Level": "Level 2"
    },
    {
        "Sl No": 538,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q1001",
        "Job Role Name": "Accounts Executive (Recording and Reporting)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 539,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3701",
        "Job Role Name": "Auto Component Assembly Fitter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 540,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q1002",
        "Job Role Name": "Lab assistant (Ceramics)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 541,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4305",
        "Job Role Name": "Poultry Feed, Food Safety and Labelling Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 542,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7103",
        "Job Role Name": "Seed Analysis In-charge",
        "NSQF Level": "5"
    },
    {
        "Sl No": 543,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q0201",
        "Job Role Name": "Sales Training Manager",
        "NSQF Level": "Level 6"
    },
    {
        "Sl No": 544,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q0101",
        "Job Role Name": "Life Insurance Agent",
        "NSQF Level": "4"
    },
    {
        "Sl No": 545,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q1201",
        "Job Role Name": "Accounts Executive (Payroll)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 546,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q0204",
        "Job Role Name": "Territory Sales Manager (Broadband)",
        "NSQF Level": "7"
    },
    {
        "Sl No": 547,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0203",
        "Job Role Name": "Production Supervisor/ In Charge \u2013 Life Sciences",
        "NSQF Level": "5"
    },
    {
        "Sl No": 548,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2400",
        "Job Role Name": "E-waste Collector",
        "NSQF Level": "3"
    },
    {
        "Sl No": 549,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1102",
        "Job Role Name": "Accessory Fitter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 550,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q8402",
        "Job Role Name": "Vehicle test Driver",
        "NSQF Level": "5"
    },
    {
        "Sl No": 551,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q1101",
        "Job Role Name": "Accounts Executive (Statutory Compliance)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 552,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1110",
        "Job Role Name": "Farm Workshop/Service Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 553,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4304",
        "Job Role Name": "Poultry Shed Designer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 554,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0912",
        "Job Role Name": "Penetration Tester",
        "NSQF Level": "7"
    },
    {
        "Sl No": 555,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q5501",
        "Job Role Name": "In - process and Final Quality Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 556,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6301",
        "Job Role Name": "Installation Engineer - L2, L3",
        "NSQF Level": "5"
    },
    {
        "Sl No": 557,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9701",
        "Job Role Name": "Driving Assistant",
        "NSQF Level": "Level 2"
    },
    {
        "Sl No": 558,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3401",
        "Job Role Name": "Press Shop helper",
        "NSQF Level": "2"
    },
    {
        "Sl No": 559,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2111",
        "Job Role Name": "Reach Truck Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 560,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0430",
        "Job Role Name": "Grader Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 561,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6605",
        "Job Role Name": "Watershed Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 562,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0901",
        "Job Role Name": "Security Analyst",
        "NSQF Level": "7"
    },
    {
        "Sl No": 563,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2702",
        "Job Role Name": "Associate-DTP",
        "NSQF Level": "7"
    },
    {
        "Sl No": 564,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1011",
        "Job Role Name": "Telecaller cum Dealership Sales Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 565,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0505",
        "Job Role Name": "Research Associate- Product Development/ Synthesis/ Medicinal Chemistry",
        "NSQF Level": "5"
    },
    {
        "Sl No": 566,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2101",
        "Job Role Name": "Associate Analytics",
        "NSQF Level": "7"
    },
    {
        "Sl No": 567,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q6301",
        "Job Role Name": "QC Inspector Level 3",
        "NSQF Level": "3"
    },
    {
        "Sl No": 568,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9702",
        "Job Role Name": "Light motor Vehicle Driver Level 3",
        "NSQF Level": "Level 3"
    },
    {
        "Sl No": 569,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1001",
        "Job Role Name": "Greenhouse Fitter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 570,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q7303",
        "Job Role Name": "Mechanical Fitter Control Panel",
        "NSQF Level": "3"
    },
    {
        "Sl No": 571,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0304",
        "Job Role Name": "Vineyard Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 572,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q5005",
        "Job Role Name": "Painting Helper",
        "NSQF Level": "2"
    },
    {
        "Sl No": 573,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1103",
        "Job Role Name": "Agriculture Machinery Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 574,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q0510",
        "Job Role Name": "Liquid Paint Processing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 575,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0503",
        "Job Role Name": "Coconut Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 576,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q5002",
        "Job Role Name": "Decorative Painter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 577,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1112",
        "Job Role Name": "Custom Hiring Service Provider",
        "NSQF Level": "5"
    },
    {
        "Sl No": 578,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3201",
        "Job Role Name": "Foundry Assistant/ Casting Assistant",
        "NSQF Level": "Level 2"
    },
    {
        "Sl No": 579,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0406",
        "Job Role Name": "Commis Chef",
        "NSQF Level": "4"
    },
    {
        "Sl No": 580,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0405",
        "Job Role Name": "Commi 1",
        "NSQF Level": "5"
    },
    {
        "Sl No": 581,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0215",
        "Job Role Name": "Mould Cleaning and Inspection Operator (Latex)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 582,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1204",
        "Job Role Name": "Building Operator- Cables",
        "NSQF Level": "4"
    },
    {
        "Sl No": 583,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0903",
        "Job Role Name": "Analyst Application Security",
        "NSQF Level": "7"
    },
    {
        "Sl No": 584,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6101",
        "Job Role Name": "Bamboo Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 585,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1501",
        "Job Role Name": "Finishing Operator (Tyre)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 586,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6001",
        "Job Role Name": "Rubber Nursery Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 587,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6002",
        "Job Role Name": "Rubber Nursery Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 588,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6113",
        "Job Role Name": "Supervisor-Technically Specified Rubber",
        "NSQF Level": "5"
    },
    {
        "Sl No": 589,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4301",
        "Job Role Name": "Broiler Farm Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 590,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7701",
        "Job Role Name": "Agriculture Field Officer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 591,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q6804",
        "Job Role Name": "Maintenance Technician -Electrical- L3",
        "NSQF Level": "Level 3"
    },
    {
        "Sl No": 592,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6602",
        "Job Role Name": "Village Water Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 593,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q3201",
        "Job Role Name": "LPG Delivery Personnel",
        "NSQF Level": "4"
    },
    {
        "Sl No": 594,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9706",
        "Job Role Name": "Ambulance Driver",
        "NSQF Level": "4"
    },
    {
        "Sl No": 595,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q9104",
        "Job Role Name": "Senior Interior Designer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 596,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2306",
        "Job Role Name": "Data Feeder Warehouse",
        "NSQF Level": "3"
    },
    {
        "Sl No": 597,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2315",
        "Job Role Name": "Material Handling Equipment (MHE) Maintenance Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 598,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4205",
        "Job Role Name": "Meet & Greet officer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 599,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3502",
        "Job Role Name": "Colourist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 600,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4303",
        "Job Role Name": "Visa Assistance Consultant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 601,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0203",
        "Job Role Name": "Bar Bender and Steel Fixer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 602,
        "SSC name": "Domestic Workers Sector Skill Council",
        "QP Code": "DWC/Q0203",
        "Job Role Name": "Caregiver - Mother and Newborn (Non Clinical)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 603,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0203",
        "Job Role Name": "Retreaded Tyre Curing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 604,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0206",
        "Job Role Name": "Transfer Moulding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 605,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0301",
        "Job Role Name": "Lab Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 606,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q8702",
        "Job Role Name": "Bamboo Mat Weaver",
        "NSQF Level": "3"
    },
    {
        "Sl No": 607,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0117",
        "Job Role Name": "Junior Batching Plant Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 608,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0216",
        "Job Role Name": "Bladder Assembly Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 609,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2509",
        "Job Role Name": "Tyre Component Stock Preparation Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 610,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9703",
        "Job Role Name": "Commercial Vehicle Driver Level 4",
        "NSQF Level": "4"
    },
    {
        "Sl No": 611,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3106",
        "Job Role Name": "Set Plasterer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 612,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3403",
        "Job Role Name": "Sound Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 613,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4502",
        "Job Role Name": "Piggery Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 614,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q0501",
        "Job Role Name": "Shaving Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 615,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5108",
        "Job Role Name": "Aquarium Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 616,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3001",
        "Job Role Name": "Script Editor",
        "NSQF Level": "7"
    },
    {
        "Sl No": 617,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4401",
        "Job Role Name": "Plastics Product & Mould Designer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 618,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q6101",
        "Job Role Name": "Recyclable Waste Collector & Segregator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 619,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2502",
        "Job Role Name": "Line Assembler-Telecom Products",
        "NSQF Level": "4"
    },
    {
        "Sl No": 620,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0207",
        "Job Role Name": "Account Director (Advertising Agency)",
        "NSQF Level": "6"
    },
    {
        "Sl No": 621,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4601",
        "Job Role Name": "Machine Operator Assistant Plastics Extrusion",
        "NSQF Level": "3"
    },
    {
        "Sl No": 622,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q2702",
        "Job Role Name": "Lead Assessor",
        "NSQF Level": "6"
    },
    {
        "Sl No": 623,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3108",
        "Job Role Name": "Props Master",
        "NSQF Level": "5"
    },
    {
        "Sl No": 624,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q7601",
        "Job Role Name": "Assistant Lab Technician - Food and Agricultural Commodities",
        "NSQF Level": "4"
    },
    {
        "Sl No": 625,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0405",
        "Job Role Name": "Designer Mechanical",
        "NSQF Level": "5"
    },
    {
        "Sl No": 626,
        "SSC name": "Sports, Physical Education, Fitness and Leisure Sector Skill Council",
        "QP Code": "SPF/Q1104",
        "Job Role Name": "Lifeguard Pools And Beaches",
        "NSQF Level": "4"
    },
    {
        "Sl No": 627,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q4605",
        "Job Role Name": "CCTV Installation Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 628,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q1106",
        "Job Role Name": "Junior Mechanic (Electrical/ Electronics/ Instrumentation)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 629,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q5102",
        "Job Role Name": "Powder Coater",
        "NSQF Level": "4"
    },
    {
        "Sl No": 630,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6401",
        "Job Role Name": "Optical Fiber Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 631,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2101",
        "Job Role Name": "In-Store Promoter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 632,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q0101",
        "Job Role Name": "Customer Care Executive-Relationship Center",
        "NSQF Level": "4"
    },
    {
        "Sl No": 633,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3402",
        "Job Role Name": "Sound Engineer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 634,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0202",
        "Job Role Name": "Business Builder/Retailer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 635,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5302",
        "Job Role Name": "Drying Range Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 636,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q2005",
        "Job Role Name": "Cottage Cheese Maker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 637,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2206",
        "Job Role Name": "Pirn Winding Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 638,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q2007",
        "Job Role Name": "Supervisor: Dairy Products Processing",
        "NSQF Level": "5"
    },
    {
        "Sl No": 639,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q8003",
        "Job Role Name": "Soya Beverage Making Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 640,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0105",
        "Job Role Name": "Drawframe Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 641,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0401",
        "Job Role Name": "Fitter Spinning Preparatory",
        "NSQF Level": "5"
    },
    {
        "Sl No": 642,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q4404",
        "Job Role Name": "Plastic Moulding Shift In charge",
        "NSQF Level": "6"
    },
    {
        "Sl No": 643,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q3004",
        "Job Role Name": "Meat and Poultry Processor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 644,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q7603",
        "Job Role Name": "Food Microbiologist",
        "NSQF Level": "6"
    },
    {
        "Sl No": 645,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q1007",
        "Job Role Name": "Corn Starch Manufacturing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 646,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q5315",
        "Job Role Name": "EMS Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 647,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0306",
        "Job Role Name": "Chargehand \u2013 Shuttering Carpenter -system",
        "NSQF Level": "4"
    },
    {
        "Sl No": 648,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q0102",
        "Job Role Name": "Broadband Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 649,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0106",
        "Job Role Name": "Mason Marble, Granite and Stone",
        "NSQF Level": "4"
    },
    {
        "Sl No": 650,
        "SSC name": "Indian Plumbing Skills Council",
        "QP Code": "PSC/Q0112",
        "Job Role Name": "Plumber (Maintenance & Servicing)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 651,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0201",
        "Job Role Name": "Ring Frame Tenter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 652,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0203",
        "Job Role Name": "Housekeeping Attendant (Manual Cleaner)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 653,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q7004",
        "Job Role Name": "Cold Storage Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 654,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1208",
        "Job Role Name": "Foreman Fabrication",
        "NSQF Level": "5"
    },
    {
        "Sl No": 655,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/AGR/Q1201",
        "Job Role Name": "Organic grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 656,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q2902",
        "Job Role Name": "Home Delivery Boy",
        "NSQF Level": "3"
    },
    {
        "Sl No": 657,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1201",
        "Job Role Name": "Helper Fabrication",
        "NSQF Level": "1"
    },
    {
        "Sl No": 658,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/FIC/Q5003",
        "Job Role Name": "Plant Biscuit Production Specialist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 659,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/SSC/Q2211",
        "Job Role Name": "CRM Domestic Non-Voice",
        "NSQF Level": "4"
    },
    {
        "Sl No": 660,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/MES/Q1801",
        "Job Role Name": "Makeup Artist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 661,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1253",
        "Job Role Name": "Senior Construction Welder MIG/TIG/SMAW",
        "NSQF Level": "5"
    },
    {
        "Sl No": 662,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWDSGJ/Q0103",
        "Job Role Name": "Solar PV Installer - Civil",
        "NSQF Level": "4"
    },
    {
        "Sl No": 663,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2201",
        "Job Role Name": "Associate - Customer Care (Non-Voice)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 664,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6209",
        "Job Role Name": "Network Engineer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 665,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0310",
        "Job Role Name": "Shuttering Carpenter -Conventional",
        "NSQF Level": "4"
    },
    {
        "Sl No": 666,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q7202",
        "Job Role Name": "Technical Support Executive - Voice",
        "NSQF Level": "5"
    },
    {
        "Sl No": 667,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/THC/Q0203",
        "Job Role Name": "House Keeping Attendant (Manual Cleaning)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 668,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/CON/Q0602",
        "Job Role Name": "Assistant Electrician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 669,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/HSS/Q5201",
        "Job Role Name": "Diet Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 670,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/RAS/Q0101",
        "Job Role Name": "Retail Store Ops Assistant",
        "NSQF Level": "1"
    },
    {
        "Sl No": 671,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1210",
        "Job Role Name": "Multi Skill Technician \u2013 Fabrication",
        "NSQF Level": "3"
    },
    {
        "Sl No": 672,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q5001",
        "Job Role Name": "Supervisor - Decorative Application",
        "NSQF Level": "5"
    },
    {
        "Sl No": 673,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0203",
        "Job Role Name": "Business Leader/Multi-outlet Retailer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 674,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0302",
        "Job Role Name": "Mango Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 675,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0502",
        "Job Role Name": "Tea Plantation Worker",
        "NSQF Level": "2"
    },
    {
        "Sl No": 676,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0203",
        "Job Role Name": "Sugarcane Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 677,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0202",
        "Job Role Name": "Cotton Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 678,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3202",
        "Job Role Name": "Casting Technician Level 3",
        "NSQF Level": "3"
    },
    {
        "Sl No": 679,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3033",
        "Job Role Name": "Courier Branch Sales Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 680,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q5703",
        "Job Role Name": "Cleaner \u2013 Carpet and Chair",
        "NSQF Level": "4"
    },
    {
        "Sl No": 681,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1206",
        "Job Role Name": "Building Operator - Rubber to Metal Bonding",
        "NSQF Level": "4"
    },
    {
        "Sl No": 682,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2602",
        "Job Role Name": "Rubber Tube Extruder Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 683,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6112",
        "Job Role Name": "Factory Manager Technically Specified Rubber",
        "NSQF Level": "6"
    },
    {
        "Sl No": 684,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0201",
        "Job Role Name": "Assistant Oxy Fuel Gas Cutter",
        "NSQF Level": "2"
    },
    {
        "Sl No": 685,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1203",
        "Job Role Name": "Vermicompost Producer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 686,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5403",
        "Job Role Name": "Finishing Machine Operator (Zero-Zero/Compacting)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 687,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1105",
        "Job Role Name": "Pattern Master",
        "NSQF Level": "5"
    },
    {
        "Sl No": 688,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q3202",
        "Job Role Name": "In-Store Demonstrator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 689,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1301",
        "Job Role Name": "Live Action Director",
        "NSQF Level": "7"
    },
    {
        "Sl No": 690,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0507",
        "Job Role Name": "Engineer Trainee",
        "NSQF Level": "7"
    },
    {
        "Sl No": 691,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q0603",
        "Job Role Name": "Tumbling Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 692,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q5109",
        "Job Role Name": "Protective and Marine Painter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 693,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q3002",
        "Job Role Name": "Attendant Sub-Station (66/11, 33/11 KV)- Power Distribution",
        "NSQF Level": "4"
    },
    {
        "Sl No": 694,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0301",
        "Job Role Name": "Autoconer Tenter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 695,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5402",
        "Job Role Name": "Calendaring Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 696,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q4102",
        "Job Role Name": "Knitting Machine Operator Flat Bed Knitting",
        "NSQF Level": "4"
    },
    {
        "Sl No": 697,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q6301",
        "Job Role Name": "Electrical Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 698,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0407",
        "Job Role Name": "Assistant Paint Inspector",
        "NSQF Level": "5"
    },
    {
        "Sl No": 699,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0205",
        "Job Role Name": "Foreman Reinforcement",
        "NSQF Level": "5"
    },
    {
        "Sl No": 700,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5301",
        "Job Role Name": "Washing Range Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 701,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5401",
        "Job Role Name": "Stenter machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 702,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2207",
        "Job Role Name": "Shuttleless Loom Weaver - Water Jet",
        "NSQF Level": "4"
    },
    {
        "Sl No": 703,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q7001",
        "Job Role Name": "Food Products Packaging Technician",
        "NSQF Level": "5"
    },
    {
        "Sl No": 704,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q8501",
        "Job Role Name": "Traditional Snack and Savoury Maker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 705,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1202",
        "Job Role Name": "Assistant construction Fitter",
        "NSQF Level": "2"
    },
    {
        "Sl No": 706,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1904",
        "Job Role Name": "Community Journalist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 707,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1201",
        "Job Role Name": "Dancer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 708,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/HCS/Q5412",
        "Job Role Name": "Handloom Weaver (Carpets)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 709,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/TSC/Q7201",
        "Job Role Name": "Hank dyer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 710,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q2002",
        "Job Role Name": "Dairy Processing Equipment Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 711,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2214",
        "Job Role Name": "Collections Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 712,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0603",
        "Job Role Name": "Construction Electrician - LV",
        "NSQF Level": "4"
    },
    {
        "Sl No": 713,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q5103",
        "Job Role Name": "Lead Assembler - Modular Furniture",
        "NSQF Level": "4"
    },
    {
        "Sl No": 714,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q5102",
        "Job Role Name": "Cabinet Maker - Modular Furniture (Kitchen)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 715,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q0106",
        "Job Role Name": "Design Assistant - Wooden/Modular Furniture",
        "NSQF Level": "4"
    },
    {
        "Sl No": 716,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/DWC/Q0101",
        "Job Role Name": "Housekeeper cum cook",
        "NSQF Level": "3"
    },
    {
        "Sl No": 717,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0402",
        "Job Role Name": "Solanaceous Crop Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 718,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3503",
        "Job Role Name": "CNC Operator / Machining Technician L4",
        "NSQF Level": "4"
    },
    {
        "Sl No": 719,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0112",
        "Job Role Name": "Rubber Internal Mixer Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 720,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3502",
        "Job Role Name": "Tyre Retreading-Building & Curing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 721,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6105",
        "Job Role Name": "Rubber Plantation Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 722,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6109",
        "Job Role Name": "Field Supervisor (Latex Harvest)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 723,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q2203",
        "Job Role Name": "Yoga Trainer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 724,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0202",
        "Job Role Name": "Assistant Manual Metal Arc Welding/ Shielded Metal Arc Welding Welder",
        "NSQF Level": "2"
    },
    {
        "Sl No": 725,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0110",
        "Job Role Name": "Operator- Conventional Turning",
        "NSQF Level": "2"
    },
    {
        "Sl No": 726,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4901",
        "Job Role Name": "Hatchery Production Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 727,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6604",
        "Job Role Name": "Watershed Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 728,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1010",
        "Job Role Name": "Hand Embroiderer (Adda Wala)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 729,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q3301",
        "Job Role Name": "Tank Lorry Driver-Petroleum Products",
        "NSQF Level": ""
    },
    {
        "Sl No": 730,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4103",
        "Job Role Name": "Dairy Farm Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 731,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4908",
        "Job Role Name": "Fish Seed Grower",
        "NSQF Level": "5"
    },
    {
        "Sl No": 732,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5102",
        "Job Role Name": "Fishing Boat Maintenance Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 733,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q9102",
        "Job Role Name": "Lead Interior Designer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 734,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0208",
        "Job Role Name": "Account Executive (Advertising Agency)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 735,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q2801",
        "Job Role Name": "Executive Producer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 736,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0102",
        "Job Role Name": "Assistant Mason",
        "NSQF Level": "2"
    },
    {
        "Sl No": 737,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0302",
        "Job Role Name": "Assistant Shuttering Carpenter",
        "NSQF Level": "2"
    },
    {
        "Sl No": 738,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q0103",
        "Job Role Name": "Jam, Jelly and Ketchup Processing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 739,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q6601",
        "Job Role Name": "Wastewater Treatment Plant Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 740,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q5601",
        "Job Role Name": "Helper- Finishing",
        "NSQF Level": "2"
    },
    {
        "Sl No": 741,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q2503",
        "Job Role Name": "Texturing Artist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 742,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3002",
        "Job Role Name": "Script Writer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 743,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4801",
        "Job Role Name": "Machine Operator Assistant Plastics Processing",
        "NSQF Level": "3"
    },
    {
        "Sl No": 744,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0602",
        "Job Role Name": "ASSISTANT GRAPHIC DESIGNER",
        "NSQF Level": "3"
    },
    {
        "Sl No": 745,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4702",
        "Job Role Name": "Plastics Mould Manufacturing Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 746,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4701",
        "Job Role Name": "Advanced Plastics Mould Manufacturing Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 747,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q3603",
        "Job Role Name": "Assorter(Advanced)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 748,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0107",
        "Job Role Name": "Retail Store Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 749,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q9002",
        "Job Role Name": "Food Regulatory Affairs Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 750,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7301",
        "Job Role Name": "Cone Winder cum Pirn Winder",
        "NSQF Level": "3"
    },
    {
        "Sl No": 751,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2403",
        "Job Role Name": "Fitter - Shuttleless Weaving Machine: Rapier",
        "NSQF Level": "5"
    },
    {
        "Sl No": 752,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5601",
        "Job Role Name": "Folding Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 753,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q5003",
        "Job Role Name": "Plant Biscuit Production Specialist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 754,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3601",
        "Job Role Name": "Vehicle Assembly Fitter/ Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 755,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1005",
        "Job Role Name": "Sales Consultant (retail)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 756,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4404",
        "Job Role Name": "Travel Consultant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 757,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4302",
        "Job Role Name": "Broiler Farm Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 758,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0604",
        "Job Role Name": "Foreman \u2013 Electrician works (Construction)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 759,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0105",
        "Job Role Name": "Actor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 760,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1501",
        "Job Role Name": "Music Composer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 761,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/AGR/Q4101",
        "Job Role Name": "Dairy Farmer/ Entrepreneur",
        "NSQF Level": "4"
    },
    {
        "Sl No": 762,
        "SSC name": "Indian Plumbing Skills Council",
        "QP Code": "PSC/Q0114",
        "Job Role Name": "Plumbing Supervisor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 763,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q5101",
        "Job Role Name": "Assembler Modular Furniture",
        "NSQF Level": "3"
    },
    {
        "Sl No": 764,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/HCS/Q2801",
        "Job Role Name": "Casting Operator (Metal Handicrafts)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 765,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/SSC/Q2213",
        "Job Role Name": "Domestic Biometric Data Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 766,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0301",
        "Job Role Name": "Banana Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 767,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0805",
        "Job Role Name": "Assistant Groundskeeper",
        "NSQF Level": "3"
    },
    {
        "Sl No": 768,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0102",
        "Job Role Name": "Wheat Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 769,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2314",
        "Job Role Name": "Loading Supervisor",
        "NSQF Level": "3"
    },
    {
        "Sl No": 770,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0212",
        "Job Role Name": "Mould Inspection, Cleaning, Storage and Handling Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 771,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6110",
        "Job Role Name": "Manager Production (CENEX)",
        "NSQF Level": "6"
    },
    {
        "Sl No": 772,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0204",
        "Job Role Name": "Manual Metal Arc Welding/ Shielded Metal Arc Welding Welder",
        "NSQF Level": "3"
    },
    {
        "Sl No": 773,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4910",
        "Job Role Name": "Ornamental Fish Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 774,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6105",
        "Job Role Name": "Lac Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 775,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q4100",
        "Job Role Name": "Tower Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 776,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q3101",
        "Job Role Name": "Retail Outlet Attendant (Oil & Gas)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 777,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0809",
        "Job Role Name": "Garden cum Nursery Raiser",
        "NSQF Level": "4"
    },
    {
        "Sl No": 778,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4907",
        "Job Role Name": "Crab Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 779,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3102",
        "Job Role Name": "Art Director",
        "NSQF Level": "6"
    },
    {
        "Sl No": 780,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0503",
        "Job Role Name": "Layout Designer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 781,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3503",
        "Job Role Name": "Rendering Artist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 782,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q3104",
        "Job Role Name": "Field Technician Other Home Appliances",
        "NSQF Level": "4"
    },
    {
        "Sl No": 783,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0901",
        "Job Role Name": "EOT Overhead Crane Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 784,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q3002",
        "Job Role Name": "Helper Finishing",
        "NSQF Level": "2"
    },
    {
        "Sl No": 785,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q0505",
        "Job Role Name": "Production QC In-Charge",
        "NSQF Level": "5"
    },
    {
        "Sl No": 786,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q0701",
        "Job Role Name": "Handmade Gold and Gems-set Jewellery - Polisher and Cleaner",
        "NSQF Level": "3"
    },
    {
        "Sl No": 787,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4101",
        "Job Role Name": "Machine Operator Assistant Blow Moulding",
        "NSQF Level": "3"
    },
    {
        "Sl No": 788,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q2501",
        "Job Role Name": "Modeller",
        "NSQF Level": "3"
    },
    {
        "Sl No": 789,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0104",
        "Job Role Name": "Combing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 790,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5701",
        "Job Role Name": "Fitter - Processing",
        "NSQF Level": "5"
    },
    {
        "Sl No": 791,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q2004",
        "Job Role Name": "Ice Cream Processing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 792,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q9005",
        "Job Role Name": "Industrial Production Worker-Food Processing",
        "NSQF Level": "3"
    },
    {
        "Sl No": 793,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q7602",
        "Job Role Name": "Quality Assurance Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 794,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q3007",
        "Job Role Name": "Street Food Vendor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 795,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5206",
        "Job Role Name": "Screen preparatory operator rotary/ flat bed",
        "NSQF Level": "4"
    },
    {
        "Sl No": 796,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0106",
        "Job Role Name": "Speed Frame Operator Tenter & Doffer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 797,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7302",
        "Job Role Name": "Warper",
        "NSQF Level": "3"
    },
    {
        "Sl No": 798,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2101",
        "Job Role Name": "Warper - Direct Warping Machine",
        "NSQF Level": "4"
    },
    {
        "Sl No": 799,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q7104",
        "Job Role Name": "CCTV Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 800,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1105",
        "Job Role Name": "Telecaller",
        "NSQF Level": "4"
    },
    {
        "Sl No": 801,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0101",
        "Job Role Name": "Engineer - Technical Support (Level 1)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 802,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1002",
        "Job Role Name": "Pavement Layer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 803,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/AMH/Q0301",
        "Job Role Name": "Sewing Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 804,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/AMH/Q1407",
        "Job Role Name": "Packer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 805,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/SGJ/Q0101",
        "Job Role Name": "Solar PV Installer (Suryamitra)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 806,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q3004",
        "Job Role Name": "Junior Engineer (JE)-Power Distribution",
        "NSQF Level": "5"
    },
    {
        "Sl No": 807,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0205",
        "Job Role Name": "Self-employed e-tailer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 808,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/SSC/Q0110",
        "Job Role Name": "Domestic IT Helpdesk Attendant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 809,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0305",
        "Job Role Name": "Vineyard Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 810,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1417",
        "Job Role Name": "Car Washer cum Auto Service Technician L-3",
        "NSQF Level": "3"
    },
    {
        "Sl No": 811,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q6805",
        "Job Role Name": "Maintenance Technician -Mechanical- L3",
        "NSQF Level": "Level 3"
    },
    {
        "Sl No": 812,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0103",
        "Job Role Name": "Kneader Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 813,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3406",
        "Job Role Name": "Finishing and Packaging Operator (Latex)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 814,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7802",
        "Job Role Name": "Community Service Provider",
        "NSQF Level": "4"
    },
    {
        "Sl No": 815,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0901",
        "Job Role Name": "Merchandiser",
        "NSQF Level": "5"
    },
    {
        "Sl No": 816,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5103",
        "Job Role Name": "Fishing Boat Mechanic",
        "NSQF Level": "4"
    },
    {
        "Sl No": 817,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0306",
        "Job Role Name": "Makhana Grower cum Processor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 818,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q6102",
        "Job Role Name": "Safai Karmachari",
        "NSQF Level": "3"
    },
    {
        "Sl No": 819,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6211",
        "Job Role Name": "Drive Test Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 820,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q2805",
        "Job Role Name": "Production Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 821,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0101",
        "Job Role Name": "Helper Mason",
        "NSQF Level": "1"
    },
    {
        "Sl No": 822,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5201",
        "Job Role Name": "Diet Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 823,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q5502",
        "Job Role Name": "Helper- Parts Making",
        "NSQF Level": "2"
    },
    {
        "Sl No": 824,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0203",
        "Job Role Name": "Wire Saw Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 825,
        "SSC name": "Indian Plumbing Skills Council",
        "QP Code": "PSC/Q0104",
        "Job Role Name": "Plumber (General)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 826,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0202",
        "Job Role Name": "Sales Manager (Media Org.)",
        "NSQF Level": "6"
    },
    {
        "Sl No": 827,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q5001",
        "Job Role Name": "Testing & Quality Control for Plastic Materials & Products Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 828,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q2601",
        "Job Role Name": "Trainer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 829,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q0201",
        "Job Role Name": "Sales Executive Broadband",
        "NSQF Level": "4"
    },
    {
        "Sl No": 830,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0101",
        "Job Role Name": "Blowroom Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 831,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2402",
        "Job Role Name": "Fitter - Autoloom Weaving Machine",
        "NSQF Level": "5"
    },
    {
        "Sl No": 832,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2406",
        "Job Role Name": "Oiler - Weaving Machine",
        "NSQF Level": "3"
    },
    {
        "Sl No": 833,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q9007",
        "Job Role Name": "Multi Skill Technician (Food Processing)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 834,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q4101",
        "Job Role Name": "Tool Room Technician/operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 835,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q5102",
        "Job Role Name": "Pick & Place assembly Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 836,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q2401",
        "Job Role Name": "Bare Board Testing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 837,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0313",
        "Job Role Name": "Assistant Scaffolder-Conventional",
        "NSQF Level": "2"
    },
    {
        "Sl No": 838,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0303",
        "Job Role Name": "TFO Tenter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 839,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7306",
        "Job Role Name": "Jacquard weaver - Handloom",
        "NSQF Level": "4"
    },
    {
        "Sl No": 840,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q2903",
        "Job Role Name": "Counter Sales Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 841,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q0104",
        "Job Role Name": "Senior Beauty Therapist",
        "NSQF Level": "5"
    },
    {
        "Sl No": 842,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0707",
        "Job Role Name": "Chargehand \u2013 Piling",
        "NSQF Level": "4"
    },
    {
        "Sl No": 843,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0704",
        "Job Role Name": "Rigger \u2013 Piling",
        "NSQF Level": "4"
    },
    {
        "Sl No": 844,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0706",
        "Job Role Name": "Digital Marketing Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 845,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/ELE/Q8104",
        "Job Role Name": "Mobile Phone Hardware Repair Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 846,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/LSS/Q2501",
        "Job Role Name": "Stitching Operator (Footwear)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 847,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0301",
        "Job Role Name": "Seller Activation Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 848,
        "SSC name": "Indian Plumbing Skills Council",
        "QP Code": "PSC/Q0107",
        "Job Role Name": "Plumber (Pipeline)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 849,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/SSC/Q0508",
        "Job Role Name": "Junior Software Developer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 850,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/SSC/Q0503",
        "Job Role Name": "Web Developer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 851,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0104",
        "Job Role Name": "Pulses Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 852,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0401",
        "Job Role Name": "Bulb Crop Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 853,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0403",
        "Job Role Name": "Tuber Crop Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 854,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1902",
        "Job Role Name": "Repair - Welder",
        "NSQF Level": "4"
    },
    {
        "Sl No": 855,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3026",
        "Job Role Name": "Courier Sorter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 856,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3032",
        "Job Role Name": "Delivery Management Cell Agent",
        "NSQF Level": "4"
    },
    {
        "Sl No": 857,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4302",
        "Job Role Name": "Ticketing Consultant",
        "NSQF Level": "5"
    },
    {
        "Sl No": 858,
        "SSC name": "Domestic Workers Sector Skill Council",
        "QP Code": "DWC/Q0202",
        "Job Role Name": "Baby Caregiver (Non Clinical)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 859,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0109",
        "Job Role Name": "Loading and Unloading Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 860,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6102",
        "Job Role Name": "General Worker (Ribbed smoked sheet Trading)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 861,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7601",
        "Job Role Name": "Agriculture Extension Service Provider",
        "NSQF Level": "4"
    },
    {
        "Sl No": 862,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7801",
        "Job Role Name": "Bare foot Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 863,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0501",
        "Job Role Name": "Store Keeper",
        "NSQF Level": "3"
    },
    {
        "Sl No": 864,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4911",
        "Job Role Name": "Aquatic Animal Health Lab Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 865,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5101",
        "Job Role Name": "Fishing Boat Deckhand",
        "NSQF Level": "4"
    },
    {
        "Sl No": 866,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5002",
        "Job Role Name": "Fishing Boat Driver (Small Mechanized vessels< 20 OAL)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 867,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0506",
        "Job Role Name": "Clean-Up Artist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 868,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3505",
        "Job Role Name": "Compositor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 869,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q4601",
        "Job Role Name": "Field Technician Computing And Peripherals",
        "NSQF Level": "4"
    },
    {
        "Sl No": 870,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q8101",
        "Job Role Name": "DTH Set Top Box Installation & Service Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 871,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0906",
        "Job Role Name": "Bearing Maintenance",
        "NSQF Level": "3"
    },
    {
        "Sl No": 872,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0908",
        "Job Role Name": "Rigger: Rigging of Heavy Material",
        "NSQF Level": "3"
    },
    {
        "Sl No": 873,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0103",
        "Job Role Name": "Excavator Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 874,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q0102",
        "Job Role Name": "Technical Sales Representative",
        "NSQF Level": "5"
    },
    {
        "Sl No": 875,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3104",
        "Job Role Name": "Set Painter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 876,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q2701",
        "Job Role Name": "Assessor",
        "NSQF Level": "6"
    },
    {
        "Sl No": 877,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0306",
        "Job Role Name": "Tool and Die Maker",
        "NSQF Level": "5"
    },
    {
        "Sl No": 878,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2300",
        "Job Role Name": "Telecom Terminal Equipment Application Developer (Android)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 879,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2201",
        "Job Role Name": "Automatic Shuttle Loom Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 880,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q4201",
        "Job Role Name": "Knitting Machine Fitter",
        "NSQF Level": "5"
    },
    {
        "Sl No": 881,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5203",
        "Job Role Name": "Package Dyeing Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 882,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q0109",
        "Job Role Name": "Supervisor: Fruits and Vegetable Processing",
        "NSQF Level": "5"
    },
    {
        "Sl No": 883,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0504",
        "Job Role Name": "Chargehand - Painting & Decorating",
        "NSQF Level": "4"
    },
    {
        "Sl No": 884,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0401",
        "Job Role Name": "Helper - Construction Laboratory and Field Technician",
        "NSQF Level": "2"
    },
    {
        "Sl No": 885,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7303",
        "Job Role Name": "Two shaft Handloom Weaver",
        "NSQF Level": "4"
    },
    {
        "Sl No": 886,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7801",
        "Job Role Name": "Handloom Entrepreneur",
        "NSQF Level": "6"
    },
    {
        "Sl No": 887,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0215",
        "Job Role Name": "Maintenance Assistant- Life Sciences",
        "NSQF Level": "3"
    },
    {
        "Sl No": 888,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/MES/Q1802",
        "Job Role Name": "Hairdresser",
        "NSQF Level": "4"
    },
    {
        "Sl No": 889,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q2003",
        "Job Role Name": "Butter and Ghee Processing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 890,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q0101",
        "Job Role Name": "Squash and Juice Processing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 891,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q7201",
        "Job Role Name": "Technical Support Executive - Non Voice",
        "NSQF Level": "5"
    },
    {
        "Sl No": 892,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q5903",
        "Job Role Name": "Solar LED Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 893,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/ASC/Q1402",
        "Job Role Name": "Automotive Service Technician Level 4",
        "NSQF Level": "4"
    },
    {
        "Sl No": 894,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0703",
        "Job Role Name": "Florist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 895,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1416",
        "Job Role Name": "AC Specialist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 896,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3304",
        "Job Role Name": "Automotive Body Painting Technician Level 4",
        "NSQF Level": "3"
    },
    {
        "Sl No": 897,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0303",
        "Job Role Name": "Laboratory Assistant/Chemist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 898,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6004",
        "Job Role Name": "Rubber Nursery Worker-Budder",
        "NSQF Level": "4"
    },
    {
        "Sl No": 899,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6106",
        "Job Role Name": "Rubber Plantation Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 900,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4306",
        "Job Role Name": "Small Poultry Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 901,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0305",
        "Job Role Name": "Fitter- Electrical and electronic assembly",
        "NSQF Level": "3"
    },
    {
        "Sl No": 902,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6601",
        "Job Role Name": "Community Mobilizer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 903,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1301",
        "Job Role Name": "Framer - Computerized Embroidery Machine",
        "NSQF Level": "4"
    },
    {
        "Sl No": 904,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q9101",
        "Job Role Name": "Industrial Welder (Oil & Gas)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 905,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5107",
        "Job Role Name": "Fisheries Extension Associate",
        "NSQF Level": "3"
    },
    {
        "Sl No": 906,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5106",
        "Job Role Name": "Fishing Equipment Technician (Electronics)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 907,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5105",
        "Job Role Name": "Fishing Gear Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 908,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0206",
        "Job Role Name": "Advertising Operations Coordinator (Digital)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 909,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q2804",
        "Job Role Name": "Location Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 910,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1803",
        "Job Role Name": "Prosthetic Artist",
        "NSQF Level": "5"
    },
    {
        "Sl No": 911,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0204",
        "Job Role Name": "Sales Coordinator (Media Org.)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 912,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q1301",
        "Job Role Name": "Quality Control Chemist",
        "NSQF Level": "5"
    },
    {
        "Sl No": 913,
        "SSC name": "Indian Plumbing Skills Council",
        "QP Code": "PSC/Q0302",
        "Job Role Name": "Plumbing Products Sales Officer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 914,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3401",
        "Job Role Name": "Sound Designer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 915,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0205",
        "Job Role Name": "Traffic Coordinator (Media Org.)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 916,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0115",
        "Job Role Name": "CNC Operator Turning",
        "NSQF Level": "3"
    },
    {
        "Sl No": 917,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4501",
        "Job Role Name": "Machine Operator Assistant Injection Moulding",
        "NSQF Level": "3"
    },
    {
        "Sl No": 918,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q1002",
        "Job Role Name": "Spa Therapist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 919,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0102",
        "Job Role Name": "Carding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 920,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0202",
        "Job Role Name": "Ring Frame Doffer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 921,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7602",
        "Job Role Name": "Agriculture Extension Executive",
        "NSQF Level": "6"
    },
    {
        "Sl No": 922,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0107",
        "Job Role Name": "Mason Special Finishing",
        "NSQF Level": "4"
    },
    {
        "Sl No": 923,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0108",
        "Job Role Name": "Mason Form Finished & Special Concrete",
        "NSQF Level": "4"
    },
    {
        "Sl No": 924,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2204",
        "Job Role Name": "Shuttleless Loom Weaver - Airjet",
        "NSQF Level": "4"
    },
    {
        "Sl No": 925,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7502",
        "Job Role Name": "Jacquard Harness Builder",
        "NSQF Level": "4"
    },
    {
        "Sl No": 926,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2407",
        "Job Role Name": "Shutttleless Loom Fitter - Water Jet",
        "NSQF Level": "5"
    },
    {
        "Sl No": 927,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7401",
        "Job Role Name": "Card Puncher (Automatic Machine)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 928,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q2202",
        "Job Role Name": "Associate - CRM",
        "NSQF Level": "5"
    },
    {
        "Sl No": 929,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9705",
        "Job Role Name": "Taxi Driver",
        "NSQF Level": "4"
    },
    {
        "Sl No": 930,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0803",
        "Job Role Name": "Senior Technician \u2013 Prestress",
        "NSQF Level": "6"
    },
    {
        "Sl No": 931,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/LSS/Q2301",
        "Job Role Name": "Cutter (Footwear)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 932,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q8502",
        "Job Role Name": "Spice Processing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 933,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/TEL/Q2101",
        "Job Role Name": "In-Store Promoter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 934,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q5006",
        "Job Role Name": "Assistant Decorative Painter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 935,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0401",
        "Job Role Name": "Junior Data Associate",
        "NSQF Level": "7"
    },
    {
        "Sl No": 936,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1104",
        "Job Role Name": "Irrigation Service Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 937,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7501",
        "Job Role Name": "Supply Chain Field Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 938,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7502",
        "Job Role Name": "Warehouse Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 939,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7504",
        "Job Role Name": "Ripening Chamber Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 940,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0501",
        "Job Role Name": "Coffee Plantation Worker",
        "NSQF Level": "2"
    },
    {
        "Sl No": 941,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0103",
        "Job Role Name": "Maize Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 942,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1601",
        "Job Role Name": "Maintenance Technician- Service Workshop",
        "NSQF Level": "4"
    },
    {
        "Sl No": 943,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1410",
        "Job Role Name": "Auto Body Technician Level 3",
        "NSQF Level": "3"
    },
    {
        "Sl No": 944,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1407",
        "Job Role Name": "Repair Painter- Auto body L 3",
        "NSQF Level": "Level 3"
    },
    {
        "Sl No": 945,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1801",
        "Job Role Name": "Sales Representative",
        "NSQF Level": "level 5"
    },
    {
        "Sl No": 946,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0426",
        "Job Role Name": "Assistant Mine Surveyor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 947,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q8106",
        "Job Role Name": "Digital Cable Technician - Access",
        "NSQF Level": "4"
    },
    {
        "Sl No": 948,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0113",
        "Job Role Name": "Rubber Pre-Mixing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 949,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1504",
        "Job Role Name": "Finishing Operator (Latex)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 950,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0304",
        "Job Role Name": "Fitter Mechanical Assembly",
        "NSQF Level": "3"
    },
    {
        "Sl No": 951,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4501",
        "Job Role Name": "Goat Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 952,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5109",
        "Job Role Name": "Feed Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 953,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4902",
        "Job Role Name": "Shrimp Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 954,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1210",
        "Job Role Name": "Assistant Fashion Designer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 955,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q0101",
        "Job Role Name": "Assistant Technician-Drilling (Oil & Gas)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 956,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5003",
        "Job Role Name": "Inland Capture Fisherman cum Primary Processor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 957,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0501",
        "Job Role Name": "Art Director (Animation And Gaming)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 958,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0201",
        "Job Role Name": "Sales Director (Media Org.)",
        "NSQF Level": "7"
    },
    {
        "Sl No": 959,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0201",
        "Job Role Name": "Helper Bar Bender and Steel Fixer",
        "NSQF Level": "1"
    },
    {
        "Sl No": 960,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q4606",
        "Job Role Name": "Field Technician Networking And Storage",
        "NSQF Level": "4"
    },
    {
        "Sl No": 961,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q1201",
        "Job Role Name": "Production/ Manufacturing Chemist- Life Sciences",
        "NSQF Level": "5"
    },
    {
        "Sl No": 962,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q0802",
        "Job Role Name": "QC Chemist (RM and FG)",
        "NSQF Level": "6"
    },
    {
        "Sl No": 963,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q5108",
        "Job Role Name": "General Industrial (Liquid) Painter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 964,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q0601",
        "Job Role Name": "Air Classification Mill Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 965,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0507",
        "Job Role Name": "Storyboard Artist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 966,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0601",
        "Job Role Name": "GRAPHIC DESIGNER",
        "NSQF Level": "4"
    },
    {
        "Sl No": 967,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q2803",
        "Job Role Name": "Unit Production Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 968,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q4001",
        "Job Role Name": "Assistant Beauty Wellness Consultant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 969,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2100",
        "Job Role Name": "Distributor Sales Representative",
        "NSQF Level": "4"
    },
    {
        "Sl No": 970,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0103",
        "Job Role Name": "Combing Preparatory operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 971,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2301",
        "Job Role Name": "Fabric Checker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 972,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2404",
        "Job Role Name": "Fitter - Shuttleless Weaving Machine: Projectile",
        "NSQF Level": "5"
    },
    {
        "Sl No": 973,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0203",
        "Job Role Name": "Open-End Spinning Tenter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 974,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5502",
        "Job Role Name": "Relax Dryer Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 975,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2205",
        "Job Role Name": "Knotting Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 976,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q9004",
        "Job Role Name": "Plant Manager",
        "NSQF Level": "9"
    },
    {
        "Sl No": 977,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q5312",
        "Job Role Name": "EMS Engineer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 978,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0112",
        "Job Role Name": "Supervisor Finishes",
        "NSQF Level": "6"
    },
    {
        "Sl No": 979,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0701",
        "Job Role Name": "Khalasi (Assistant Rigger)",
        "NSQF Level": "2"
    },
    {
        "Sl No": 980,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1204",
        "Job Role Name": "Gas Cutter- Construction",
        "NSQF Level": "2"
    },
    {
        "Sl No": 981,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1503",
        "Job Role Name": "Music Programmer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 982,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q3109",
        "Job Role Name": "Multi Skill Technician (Electrical)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 983,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/BWS/Q1001",
        "Job Role Name": "Assistant Spa Therapist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 984,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/SGJ/Q0102",
        "Job Role Name": "Solar PV Installer - Electrical",
        "NSQF Level": "4"
    },
    {
        "Sl No": 985,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/SSC/Q2212",
        "Job Role Name": "Domestic Data Entry Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 986,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q6001",
        "Job Role Name": "Electrician Domestic Solutions",
        "NSQF Level": "3"
    },
    {
        "Sl No": 987,
        "SSC name": "Indian Plumbing Skills Council",
        "QP Code": "PSC/Q0102",
        "Job Role Name": "Plumber (General) Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 988,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q4001",
        "Job Role Name": "Yoga Therapy Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 989,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q3002",
        "Job Role Name": "Refractionist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 990,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0504",
        "Job Role Name": "Friends of Coconut Tree",
        "NSQF Level": "4"
    },
    {
        "Sl No": 991,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q6101",
        "Job Role Name": "Fitter/ Assembler - Doors/Windows (Glass)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 992,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q7001",
        "Job Role Name": "Engineer Power Distribution",
        "NSQF Level": "6"
    },
    {
        "Sl No": 993,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1202",
        "Job Role Name": "Pesticide & Fertilizer Applicator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 994,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q0104",
        "Job Role Name": "Lead Carpenter - Wooden Furniture",
        "NSQF Level": "4"
    },
    {
        "Sl No": 995,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1105",
        "Job Role Name": "Operator-Reaper, Thresher and Crop Residue Machinery",
        "NSQF Level": "4"
    },
    {
        "Sl No": 996,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2313",
        "Job Role Name": "Warehouse Quality Checker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 997,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3029",
        "Job Role Name": "Shipment Classification Agent",
        "NSQF Level": "4"
    },
    {
        "Sl No": 998,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q2901",
        "Job Role Name": "Order Taker-Home Delivery",
        "NSQF Level": "4"
    },
    {
        "Sl No": 999,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4202",
        "Job Role Name": "Tour Vehicle Driver",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1000,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q2701",
        "Job Role Name": "Dishwasher",
        "NSQF Level": "1"
    },
    {
        "Sl No": 1001,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q3901",
        "Job Role Name": "Smartphone Assembly Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1002,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q9712",
        "Job Role Name": "CHAUFFEUR",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1003,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0104",
        "Job Role Name": "Storage Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1004,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1205",
        "Job Role Name": "Building Operator-Footwear",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1005,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2103",
        "Job Role Name": "Grinding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1006,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3501",
        "Job Role Name": "Tyre Retreading Inspection and Buffing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1007,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6104",
        "Job Role Name": "Storage Assistant (Ribbed smoked sheet Trading)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1008,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q0910",
        "Job Role Name": "Goods & Services Tax (GST) Accounts Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1009,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0103",
        "Job Role Name": "Measurement Checker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1010,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0801",
        "Job Role Name": "Embroidary Machine Operator (Zigzag Machine)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1011,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7104",
        "Job Role Name": "Seed Processing Plant Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1012,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2201",
        "Job Role Name": "Handset Repair Engineer-II",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1013,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q0107",
        "Job Role Name": "Lead Sofa Maker - Wooden Furniture",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1014,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q6103",
        "Job Role Name": "Waste Picker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1015,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1302",
        "Job Role Name": "Animation Director",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1016,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0903",
        "Job Role Name": "Assistant Cameraman",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1017,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0505",
        "Job Role Name": "Colour Key Artist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1018,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0103",
        "Job Role Name": "Mason General",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1019,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q5301",
        "Job Role Name": "Cutter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1020,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4301",
        "Job Role Name": "Machine Operator CNC Milling",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1021,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q7203",
        "Job Role Name": "Assignment Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1022,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q4703",
        "Job Role Name": "Bottom Polisher - Diamond Processing",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1023,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q0106",
        "Job Role Name": "Fruit Pulp Processing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1024,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q0200",
        "Job Role Name": "Field Sales Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1025,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0403",
        "Job Role Name": "Fitter - Post Spinning",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1026,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0402",
        "Job Role Name": "Fitter - Ring Spinning",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1027,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2405",
        "Job Role Name": "Fitter - Shuttleless Weaving Machine: Air-Jet",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1028,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q7003",
        "Job Role Name": "Modified atmosphere Storage Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1029,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2103",
        "Job Role Name": "Sizing Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1030,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q3006",
        "Job Role Name": "Multi-Cuisine Cook",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1031,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0801",
        "Job Role Name": "Infrastructure Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1032,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q1502",
        "Job Role Name": "Music Producer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1033,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/AGR/Q0801",
        "Job Role Name": "Gardener",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1034,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/BWS/Q0402",
        "Job Role Name": "Pedicurist & Manicurist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1035,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/FIC/Q0102",
        "Job Role Name": "Pickle Making Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1036,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0106",
        "Job Role Name": "Retail Departmental Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1037,
        "SSC name": "Indian Plumbing Skills Council",
        "QP Code": "PSC/Q0101",
        "Job Role Name": "Plumber (General) Helper",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1038,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/THC/Q0202",
        "Job Role Name": "Room Attendant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1039,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q6201",
        "Job Role Name": "Central Sterile Services Department - Assistant",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1040,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q6102",
        "Job Role Name": "Patient Relations Associate",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1041,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q2601",
        "Job Role Name": "Operating Theatre Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1042,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0804",
        "Job Role Name": "Assistant Gardener",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1043,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0505",
        "Job Role Name": "Neera Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1044,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1502",
        "Job Role Name": "Spare Parts Operations Executive Level 5",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1045,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2216",
        "Job Role Name": "Goods Packaging Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1046,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0110",
        "Job Role Name": "Rubber Adhesive/Cement Mixing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1047,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1101",
        "Job Role Name": "Tractor Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1048,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4102",
        "Job Role Name": "Dairy Worker",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1049,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4303",
        "Job Role Name": "Poultry Farm Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1050,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6104",
        "Job Role Name": "Timber Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1051,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6603",
        "Job Role Name": "Watershed Consultant",
        "NSQF Level": "9"
    },
    {
        "Sl No": 1052,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0902",
        "Job Role Name": "Essential Oil Extractor",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1053,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1602",
        "Job Role Name": "Export Executive",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1054,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q3401",
        "Job Role Name": "LPG Mechanic",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1055,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q6102",
        "Job Role Name": "Pipe Fitter City Gas Distribution",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1056,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4802",
        "Job Role Name": "Veterinary Clinical Assistant",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1057,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q3105",
        "Job Role Name": "Field Engineer RACW",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1058,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q0119",
        "Job Role Name": "Junior Transit Mixer Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1059,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0401",
        "Job Role Name": "Medical Sales Representative",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1060,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q1504",
        "Job Role Name": "Stone Fixer - Imitation Jewellery",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1061,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q3001",
        "Job Role Name": "Assistant-Electricity-Meter-Reader-Billing-and-Cash-Collector",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1062,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q0101",
        "Job Role Name": "Technical Helper Distribution",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1063,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q0107",
        "Job Role Name": "Consumer Energy Meter Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1064,
        "SSC name": "Strategic Manufacturing Sector Skill Council",
        "QP Code": "SMC/Q7601",
        "Job Role Name": "Technician Installation and Commissioning (Fire Safety System)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1065,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5503",
        "Job Role Name": "Compacting Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1066,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0302",
        "Job Role Name": "Cone Winding Operator-Manual & Asssembly Winding",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1067,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7201",
        "Job Role Name": "Hank Dyer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1068,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q5101",
        "Job Role Name": "Through hole assembly Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1069,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0311",
        "Job Role Name": "Chargehand - Shuttering Carpenter- Conventional",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1070,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2202",
        "Job Role Name": "Shuttleless Loom Weaver - Projectile",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1071,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2102",
        "Job Role Name": "Size Mixer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1072,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2208",
        "Job Role Name": "Power Loom Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1073,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0301",
        "Job Role Name": "Food & Beverage Service - Steward",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1074,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0201",
        "Job Role Name": "Individual Sales Professional",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1075,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q2001",
        "Job Role Name": "Dairy Products Processor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1076,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0702",
        "Job Role Name": "Rigger \u2013 Structural Erection",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1077,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0708",
        "Job Role Name": "Foreman \u2013 Erection",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1078,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0704",
        "Job Role Name": "Search Engine Optimization Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1079,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/AMH/Q1001",
        "Job Role Name": "Hand Embroiderer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1080,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/TSC/Q7302",
        "Job Role Name": "Warper",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1081,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q3603",
        "Job Role Name": "Rural Mason",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1082,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/ASC/Q1401",
        "Job Role Name": "Automotive Service Technician Level 3",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1083,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5601",
        "Job Role Name": "Medical Equipment Technician (Basic Clinical Equipment)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1084,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q6103",
        "Job Role Name": "Assistant Duty Manager - Patient Relation Services",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1085,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1106",
        "Job Role Name": "Service and Maintenance Technician-Farm Machinery",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1086,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0303",
        "Job Role Name": "Citrus Fruit Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1087,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0704",
        "Job Role Name": "Flower Handler-Packaging & Palletising",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1088,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1414",
        "Job Role Name": "Brake Specialist",
        "NSQF Level": "Level 4"
    },
    {
        "Sl No": 1089,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q3501",
        "Job Role Name": "CNC Operator / Machining Technician L3",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1090,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3036",
        "Job Role Name": "Courier Claims Processor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1091,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4301",
        "Job Role Name": "Travel Insurance Executive",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1092,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0111",
        "Job Role Name": "Mixing Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1093,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0302",
        "Job Role Name": "Lab Chemist (Latex)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1094,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3404",
        "Job Role Name": "Latex Dipping Plant Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1095,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4403",
        "Job Role Name": "Chick Sexing and Grading Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1096,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5001",
        "Job Role Name": "Marine Capture Fisherman cum Primary Processor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1097,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4905",
        "Job Role Name": "Freshwater Aquaculture Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1098,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q2255",
        "Job Role Name": "Finisher",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1099,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q2301",
        "Job Role Name": "Specialised Sewing Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1100,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q3102",
        "Job Role Name": "Retail Outlet Supervisor (Oil & Gas)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1101,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q6101",
        "Job Role Name": "Industrial Electrician (Oil & Gas)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1102,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q0102",
        "Job Role Name": "Assistant Technician-Production (Oil & Gas)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1103,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0603",
        "Job Role Name": "Spice Crop Cultivator (Electives: Herbal Spices/Seed Spices/Tree Spices/Rhizomatous Spices/Oil Yielding Spices/Pod (Cardamom) Spices)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1104,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0902",
        "Job Role Name": "Camera Operator",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1105,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0901",
        "Job Role Name": "Director Of Photography",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1106,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q8104",
        "Job Role Name": "Mobile Phone Hardware Repair Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1107,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0911",
        "Job Role Name": "Gas Tungsten Arc Welding (GTAW)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1108,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3003",
        "Job Role Name": "Script Researcher",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1109,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4802",
        "Job Role Name": "Machine Operator Assistant Plastics Sacks",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1110,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0204",
        "Job Role Name": "Business Enhancer/Multichannel Retailer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1111,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2401",
        "Job Role Name": "Fitter Weaving Preparatory",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1112,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5204",
        "Job Role Name": "Printing Machine operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1113,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0501",
        "Job Role Name": "Packing Checker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1114,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q0104",
        "Job Role Name": "Fruit Ripening Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1115,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q1002",
        "Job Role Name": "Milling Technician",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1116,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q1004",
        "Job Role Name": "Pulse Processing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1117,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q8503",
        "Job Role Name": "Convenience Food Maker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1118,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q4402",
        "Job Role Name": "Plastic Moulding Helper",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1119,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2203",
        "Job Role Name": "Shuttleless Loom Weaver - Rapier",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1120,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q6802",
        "Job Role Name": "Jewellery Retail Sales Associate",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1121,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q0503",
        "Job Role Name": "Web Developer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1122,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6206",
        "Job Role Name": "ICT Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1123,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0111",
        "Job Role Name": "Supervisor Structure",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1124,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0705",
        "Job Role Name": "Search Engine Marketing Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1125,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0703",
        "Job Role Name": "Social Media Manager",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1126,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/BWS/Q0101",
        "Job Role Name": "Assistant Beauty Therapist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1127,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q3005",
        "Job Role Name": "Offal Collector and Utilizer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1128,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1205",
        "Job Role Name": "Construction Fitter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1129,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0312",
        "Job Role Name": "Scaffolder Conventional",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1130,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4307",
        "Job Role Name": "Layer Farm Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1131,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/ASC/Q1011",
        "Job Role Name": "Telecaller cum Dealership Sales Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1132,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q2501",
        "Job Role Name": "Anaesthesia Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1133,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q5601",
        "Job Role Name": "Sales Executive",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1134,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q5004",
        "Job Role Name": "Wood Polisher",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1135,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1102",
        "Job Role Name": "Harvesting Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1136,
        "SSC name": "IT-ITeS  Sector Skill Council",
        "QP Code": "SSC/Q6702",
        "Job Role Name": "Software Developer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1137,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7503",
        "Job Role Name": "Packhouse Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1138,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0807",
        "Job Role Name": "Nursery Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1139,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0101",
        "Job Role Name": "Paddy Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1140,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0601",
        "Job Role Name": "Chillies Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1141,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0204",
        "Job Role Name": "Jute and Mesta Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1142,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3025",
        "Job Role Name": "Mail Handler",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1143,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0415",
        "Job Role Name": "Compressor Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1144,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q3001",
        "Job Role Name": "Tandoor Cook",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1145,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0202",
        "Job Role Name": "Tyre Pre Cure Preparation Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1146,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0204",
        "Job Role Name": "Bladder Curing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1147,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1207",
        "Job Role Name": "Building Operator-Sports Goods",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1148,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6101",
        "Job Role Name": "General Worker ( CENEX )",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1149,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6108",
        "Job Role Name": "Field Assistant (Latex Harvest)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1150,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6117",
        "Job Role Name": "Processing Technician-Rubber Sheeting",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1151,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0402",
        "Job Role Name": "Draughtsman Mechanical",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1152,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6102",
        "Job Role Name": "Non-Timber Forest Produce Collector",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1153,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7803",
        "Job Role Name": "Mushroom Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1154,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q3202",
        "Job Role Name": "LPG Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1155,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0701",
        "Job Role Name": "Sampling Tailor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1156,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5104",
        "Job Role Name": "Fish Retailer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1157,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5110",
        "Job Role Name": "Aquaculture Fabricator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1158,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q2502",
        "Job Role Name": "Rigging Artist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1159,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0203",
        "Job Role Name": "Sales Executive (Media Org)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1160,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q5901",
        "Job Role Name": "Solar Panel Installation Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1161,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q9302",
        "Job Role Name": "LED Light Repair Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1162,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q1101",
        "Job Role Name": "Fitter Electronic Assembly",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1163,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q5501",
        "Job Role Name": "Sticher Goods & Garments",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1164,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q0101",
        "Job Role Name": "Fleshing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1165,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0509",
        "Job Role Name": "Lab Technician/ Assistant - Life Sciences",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1166,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0604",
        "Job Role Name": "Store Assistant - Life Sciences",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1167,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3501",
        "Job Role Name": "Vfx Editor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1168,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0101",
        "Job Role Name": "Voice-Over Artist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1169,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q0301",
        "Job Role Name": "Bridal Fashion and Photographic Makeup Artist",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1170,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q0403",
        "Job Role Name": "Nail Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1171,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0410",
        "Job Role Name": "Iron & Steel Utility Hand Plant Operations",
        "NSQF Level": "1"
    },
    {
        "Sl No": 1172,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0402",
        "Job Role Name": "Visual Merchandiser",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1173,
        "SSC name": "Strategic Manufacturing Sector Skill Council",
        "QP Code": "SMC/Q3101",
        "Job Role Name": "Pipe Fitter - Shipbuilding",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1174,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q7202",
        "Job Role Name": "Security Officer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1175,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q4403",
        "Job Role Name": "Plastic Moulding Shop Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1176,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0307",
        "Job Role Name": "Chargehand Scaffolding - System",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1177,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0204",
        "Job Role Name": "Reinforcement Fitter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1178,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7403",
        "Job Role Name": "Textile Designer - Handloom Jacquard",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1179,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0102",
        "Job Role Name": "Front Office Associate",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1180,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q1101",
        "Job Role Name": "Mechanic (Engine)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1181,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q9001",
        "Job Role Name": "Processed Food Entrepreneur",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1182,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q0105",
        "Job Role Name": "Fruits and Vegetables Drying/Dehydration Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1183,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1411",
        "Job Role Name": "Automotive Service Technician (Two and Three Wheelers)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1184,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/BWS/Q0201",
        "Job Role Name": "Assistant Hair Stylist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1185,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/ELE/Q9302",
        "Job Role Name": "LED Light Repair Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1186,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/FIC/Q0103",
        "Job Role Name": "Jam Jelly & Ketchup Processing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1187,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/HCS/Q8705",
        "Job Role Name": "Bamboo Utility Handicraft Assembler",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1188,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/MES/Q0701",
        "Job Role Name": "Animator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1189,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q1003",
        "Job Role Name": "Grain Mill Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1190,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q3601",
        "Job Role Name": "Panchakarma Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1191,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0806",
        "Job Role Name": "Interior Landscaper",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1192,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0808",
        "Job Role Name": "Hydroponics Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1193,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0602",
        "Job Role Name": "Coriander Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1194,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3027",
        "Job Role Name": "Shipment Bagging Agent",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1195,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1208",
        "Job Role Name": "Building Operator: Rubber Roller",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1196,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2701",
        "Job Role Name": "Rubber Calendering Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1197,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6003",
        "Job Role Name": "Rubber Nursery Office Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1198,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6116",
        "Job Role Name": "Processing Supervisor-Rubber Sheeting",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1199,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0303",
        "Job Role Name": "Fitter Fabrication",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1200,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1510",
        "Job Role Name": "Fabric Cutter- Apparel Made-Ups & Home Furnishing",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1201,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1201",
        "Job Role Name": "Fashion Designer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1202,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4906",
        "Job Role Name": "Brackishwater Aquaculture Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1203,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0504",
        "Job Role Name": "Lighting Artist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1204,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0909",
        "Job Role Name": "Iron & Steel- Machinist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1205,
        "SSC name": "Leather Sector Skill Council",
        "QP Code": "LSS/Q7501",
        "Job Role Name": "Moulding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1206,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0423",
        "Job Role Name": "Mine Welder",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1207,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q0602",
        "Job Role Name": "Extrusion Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1208,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3103",
        "Job Role Name": "Set Carpenter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1209,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4201",
        "Job Role Name": "Machine Operator CNC Lathe",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1210,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0901",
        "Job Role Name": "Medicinal Plants Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1211,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q0102",
        "Job Role Name": "Distribution Lineman",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1212,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q1119",
        "Job Role Name": "Transport Consolidator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1213,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q3003",
        "Job Role Name": "Technician- Distribution Transformer Repair",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1214,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q2304",
        "Job Role Name": "Kitting and Labelling",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1215,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3031",
        "Job Role Name": "Shipment Query Handler",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1216,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2601",
        "Job Role Name": "Beam Carrier - Loader",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1217,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5205",
        "Job Role Name": "Dyestuff & Chemical Preparation Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1218,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3034",
        "Job Role Name": "Courier Institutional Sales Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1219,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q4101",
        "Job Role Name": "Knitting Machine Operator Circular Knitting",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1220,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0213",
        "Job Role Name": "Assistant Support \u2013 Underground",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1221,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q4103",
        "Job Role Name": "Knitting Machine Operator Warp Knitting",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1222,
        "SSC name": "Domestic Workers Sector Skill Council",
        "QP Code": "DWC/Q1701",
        "Job Role Name": "Home Cook",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1223,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q2006",
        "Job Role Name": "Milk Powder Manufacturing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1224,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0214",
        "Job Role Name": "Curing Chamber Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1225,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q7002",
        "Job Role Name": "Packing Machine Worker-Food Processing",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1226,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q0213",
        "Job Role Name": "Moulding /Curing Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1227,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q7005",
        "Job Role Name": "Purchase Assisstant-Food and Agricultural Commodities",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1228,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1502",
        "Job Role Name": "Finishing Operator (Non Tyre)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1229,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q3007",
        "Job Role Name": "Supervisor: Meat and Poultry Processing",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1230,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q2401",
        "Job Role Name": "Rubber Product-Quality Assurance Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1231,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q4102",
        "Job Role Name": "Tool Room Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1232,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q3401",
        "Job Role Name": "Latex Mixing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1233,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0120",
        "Job Role Name": "CNC Setter cum operator - Turning",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1234,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6111",
        "Job Role Name": "Supervisor (CENEX)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1235,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6107",
        "Job Role Name": "General Worker - Rubber Plantation",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1236,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0402",
        "Job Role Name": "Construction Laboratory & Field Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1237,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0104",
        "Job Role Name": "Mason Tiling",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1238,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5101",
        "Job Role Name": "Singeing & Desizing machine operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1239,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4903",
        "Job Role Name": "Aquaculture Technician",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1240,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0401",
        "Job Role Name": "CNC Programmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1241,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q8104",
        "Job Role Name": "Soil Sampler/Collector",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1242,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q0107",
        "Job Role Name": "Fruits and Vegetables Canning Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1243,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q8102",
        "Job Role Name": "Soil & Water Testing Lab Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1244,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q0702",
        "Job Role Name": "Social Media Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1245,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q8103",
        "Job Role Name": "Soil & Water Testing Lab Analyst",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1246,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/HCS/Q8704",
        "Job Role Name": "Bamboo Basket Maker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1247,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0610",
        "Job Role Name": "Cutting Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1248,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0101",
        "Job Role Name": "Retail Store Ops Assistant",
        "NSQF Level": "1"
    },
    {
        "Sl No": 1249,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5201",
        "Job Role Name": "Sericulturist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1250,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q7701",
        "Job Role Name": "Assistant Physiotherapist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1251,
        "SSC name": "Hydrocarbon Sector Skill Council",
        "QP Code": "HYC/Q6103",
        "Job Role Name": "Pipe Fitter (Oil & Gas)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1252,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q0201",
        "Job Role Name": "Radiology Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1253,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4913",
        "Job Role Name": "Pearl Culture Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1254,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q0109",
        "Job Role Name": "Lead Wood Quality Examiner - Wooden Furniture",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1255,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q3102",
        "Job Role Name": "Field Technician - Air Conditioner",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1256,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q8705",
        "Job Role Name": "Bamboo Utility Handicraft Assembler",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1257,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q0207",
        "Job Role Name": "Production/ Machine Operator - Life Sciences",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1258,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q0902",
        "Job Role Name": "Filling and Packing Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1259,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4901",
        "Job Role Name": "Machine Operator Assistant Plastics Recycling",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1260,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0302",
        "Job Role Name": "Grinder - Hand and Hand Held Power Tools",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1261,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q1001",
        "Job Role Name": "Chief Miller",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1262,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q2200",
        "Job Role Name": "Customer Care Executive-Repair Center",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1263,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q7103",
        "Job Role Name": "Personal Security Officer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1264,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6207",
        "Job Role Name": "Grass Root Telecom Provider",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1265,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5501",
        "Job Role Name": "Balloon Squeezer Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1266,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q5001",
        "Job Role Name": "Plant Baker",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1267,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q9003",
        "Job Role Name": "Production Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1268,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q1006",
        "Job Role Name": "Extruder Operator- Food Processing",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1269,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5202",
        "Job Role Name": "Soft Flow Dyeing Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1270,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0202",
        "Job Role Name": "Room Attendant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1271,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q6400",
        "Job Role Name": "Optical Fiber Splicer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1272,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1103",
        "Job Role Name": "Showroom Hostess/Host",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1273,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1109",
        "Job Role Name": "Chargehand \u2013 False Ceiling & Drywall Installer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1274,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1108",
        "Job Role Name": "Chargehand \u2013 Fa\u00e7ade Installer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1275,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/FIC/Q5005",
        "Job Role Name": "Baking Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1276,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/SSC/Q2210",
        "Job Role Name": "CRM Domestic Voice",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1277,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/RAS/Q0103",
        "Job Role Name": "Retail Trainee Associate",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1278,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/RAS/Q0104",
        "Job Role Name": "Retail Sales Associate",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1279,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/TSC/Q7303",
        "Job Role Name": "Two shaft Handloom Weaver",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1280,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/TEL/Q0100",
        "Job Role Name": "Customer Care Executive (Call Centre)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1281,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/THC/Q0301",
        "Job Role Name": "F & B Service: Steward",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1282,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/CON/Q0106",
        "Job Role Name": "Mason Marble, Granite and Stone",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1283,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q6101",
        "Job Role Name": "Hospital Front Desk Coordinator",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1284,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q8101",
        "Job Role Name": "Sales Executive - Furniture & Fittings",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1285,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1108",
        "Job Role Name": "Tractor Mechanic",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1286,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0803",
        "Job Role Name": "Apprentice Interior Landscaper",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1287,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0802",
        "Job Role Name": "Rooftop Gardener",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1288,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q3030",
        "Job Role Name": "Clearance Support Agent",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1289,
        "SSC name": "Skill Council for Mining Sector",
        "QP Code": "MIN/Q0414",
        "Job Role Name": "Banksman",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1290,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0501",
        "Job Role Name": "Guest House Caretaker",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1291,
        "SSC name": "Domestic Workers Sector Skill Council",
        "QP Code": "DWC/Q0103",
        "Job Role Name": "Household Multipurpose Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1292,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q1503",
        "Job Role Name": "Product Finishing Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1293,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q6114",
        "Job Role Name": "Processing Assistant Technically Specified Rubber",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1294,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6103",
        "Job Role Name": "Forest Nursery Raiser",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1295,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4909",
        "Job Role Name": "Mariculture Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1296,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4912",
        "Job Role Name": "Hatchery Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1297,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q9103",
        "Job Role Name": "Supervisor Interior Designer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1298,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q2802",
        "Job Role Name": "Line Producer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1299,
        "SSC name": "Infrastructure Equipment Skill Council",
        "QP Code": "IES/Q1103",
        "Job Role Name": "Mechanic (Hydraulic)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1300,
        "SSC name": "Paints and Coatings Skill Council",
        "QP Code": "PCS/Q5007",
        "Job Role Name": "Shop Tinting Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1301,
        "SSC name": "Indian Plumbing Skills Council",
        "QP Code": "PSC/Q0303",
        "Job Role Name": "Plumber (After Sales Service)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1302,
        "SSC name": "Media & Entertainment Skills Council",
        "QP Code": "MES/Q3109",
        "Job Role Name": "Set Decorator",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1303,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0302",
        "Job Role Name": "Digital Cataloguer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1304,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q4001",
        "Job Role Name": "Fish and Sea Food Processing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1305,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2302",
        "Job Role Name": "Fabric Mender",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1306,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5201",
        "Job Role Name": "Jigger Machine Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1307,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q0108",
        "Job Role Name": "Fruits and Vegetables Selection In-Charge",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1308,
        "SSC name": "Life Sciences Sector Skill Development Council",
        "QP Code": "LFS/Q2301",
        "Job Role Name": "Quality Control Biologist",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1309,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0309",
        "Job Role Name": "Foreman - Scaffolding",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1310,
        "SSC name": "Skill Council for PwD",
        "QP Code": "PWD/AGR/Q4306",
        "Job Role Name": "Small poultry farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1311,
        "SSC name": "Food Industry Capacity & Skill Initiative",
        "QP Code": "FIC/Q5004",
        "Job Role Name": "Mixing Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1312,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0102",
        "Job Role Name": "Retail Cashier",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1313,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q0206",
        "Job Role Name": "Field Survey Enumerator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1314,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q0205",
        "Job Role Name": "Multifunctional Administrative Executive",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1315,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q0204",
        "Job Role Name": "Receptionist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1316,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0307",
        "Job Role Name": "Temperate Fruit Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1317,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q6303",
        "Job Role Name": "QC Inspector Level 4",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1318,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q0402",
        "Job Role Name": "Pedicurist and Manicurist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1319,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q0102",
        "Job Role Name": "Beauty Therapist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1320,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q0202",
        "Job Role Name": "Hair Stylist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1321,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q3003",
        "Job Role Name": "Personal Trainer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1322,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q0101",
        "Job Role Name": "Assistant Beauty Therapist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1323,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q0201",
        "Job Role Name": "Assistant Hair Stylist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1324,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q2205",
        "Job Role Name": "Senior Yoga Trainer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1325,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q0401",
        "Job Role Name": "Assistant Nail Technician",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1326,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q1001",
        "Job Role Name": "Assistant Spa Therapist",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1327,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q0205",
        "Job Role Name": "Senior Stylist",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1328,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q2302",
        "Job Role Name": "Senior Wellness Neurotherapist",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1329,
        "SSC name": "Beauty & Wellness Sector Skill Council",
        "QP Code": "BWS/Q2303",
        "Job Role Name": "Master Wellness Neurotherapist",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1330,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q4524",
        "Job Role Name": "Mountaineering Camp Cook",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1331,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0810",
        "Job Role Name": "Heritage Gardener",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1332,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0801",
        "Job Role Name": "Laboratory  Technician Physical",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1333,
        "SSC name": "Indian Iron & Steel Sector Skill Council",
        "QP Code": "ISC/Q0408",
        "Job Role Name": "House Keeping with Mechanised Equipments",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1334,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q0106",
        "Job Role Name": "Rooftop Solar Grid Engineer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1335,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7901",
        "Job Role Name": "Agri Research Analyst",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1336,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4704",
        "Job Role Name": "Equine Farrier",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1337,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4702",
        "Job Role Name": "Assistant Equine Breeder",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1338,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4703",
        "Job Role Name": "Horse  Trainer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1339,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4705",
        "Job Role Name": "Equine Groom",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1340,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0308",
        "Job Role Name": "Orchard Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1341,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7506",
        "Job Role Name": "Cold Storage Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1342,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4701",
        "Job Role Name": "Stud Farm Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1343,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7908",
        "Job Role Name": "Agri Commodity Fumigation Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1344,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0811",
        "Job Role Name": "Horticulture Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1345,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1204",
        "Job Role Name": "Farm Worker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1346,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7903",
        "Job Role Name": "Risk Analyst Manager-Agri Commodity",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1347,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7805",
        "Job Role Name": "Institution Development Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1348,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7904",
        "Job Role Name": "Agri Commodity Procurement Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1349,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7507",
        "Job Role Name": "Coldstore Keeper",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1350,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7510",
        "Job Role Name": "Agri Warehouse Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1351,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7907",
        "Job Role Name": "Produce Mapping Surveyor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1352,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1206",
        "Job Role Name": "Farm Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1353,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7505",
        "Job Role Name": "Cold Storage Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1354,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7905",
        "Job Role Name": "Electronic Trading Supervisor-Agri Commodity",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1355,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7902",
        "Job Role Name": "Agri Commodity Quality Assayer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1356,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7508",
        "Job Role Name": "CA Store Technician",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1357,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7906",
        "Job Role Name": "Commodity Account Manager",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1358,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0116",
        "Job Role Name": "CNC Operator - Vertical Machining Centre",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1359,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0123",
        "Job Role Name": "CNC Setter cum Operator - Vertical Machining Centre",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1360,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0209",
        "Job Role Name": "Metal Inert Gas/ Metal Active Gas/ Gas Metal Arc Welder (MIG/MAG/GMAW)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1361,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q8702",
        "Job Role Name": "Paper Bag Maker",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1362,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q6404",
        "Job Role Name": "Faecal Sludge Treatment Plant O&M Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1363,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q6403",
        "Job Role Name": "Desludging Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1364,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q6402",
        "Job Role Name": "Septic Tank Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1365,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1910",
        "Job Role Name": "Boutique Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1366,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q2010",
        "Job Role Name": "Lineman Distribution",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1367,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q1002",
        "Job Role Name": "Cable Jointer Electrical Power System",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1368,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q1705",
        "Job Role Name": "Industrial Electrician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1369,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q8401",
        "Job Role Name": "Business Correspondent and Business Facilitator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1370,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q3802",
        "Job Role Name": "Mutual Fund Agent",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1371,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q2303",
        "Job Role Name": "Debt Recovery Agent",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1372,
        "SSC name": "Banking, Financial Services & Insurance (BFSI) Sector Skill Council of India",
        "QP Code": "BSC/Q3801",
        "Job Role Name": "Insurance Agent",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1373,
        "SSC name": "Power Sector Skill Council",
        "QP Code": "PSS/Q4401",
        "Job Role Name": "Electrical Winder",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1374,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0403",
        "Job Role Name": "Quality Technician",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1375,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/ELE/Q4609",
        "Job Role Name": "Installation Technician \u2013 Computing and Peripherals",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1376,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q0207",
        "Job Role Name": "Office Operations Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1377,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4914",
        "Job Role Name": "Coldwater Aquaculture Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1378,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4915",
        "Job Role Name": "Seaweed Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1379,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4916",
        "Job Role Name": "Cage Culture Fish Farmer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1380,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q4101",
        "Job Role Name": "Cupping Therapy Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1381,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q3901",
        "Job Role Name": "Ayurveda Ahara & Poshana Sahayak",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1382,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q3902",
        "Job Role Name": "Ayurveda Dietician",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1383,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0901",
        "Job Role Name": "Maintenance Fitter - Mechanical",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1384,
        "SSC name": "Sports, Physical Education, Fitness and Leisure Sector Skill Council",
        "QP Code": "SPF/Q1105",
        "Job Role Name": "Unarmed Self-Defence Instructor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1385,
        "SSC name": "Sports, Physical Education, Fitness and Leisure Sector Skill Council",
        "QP Code": "SPF/Q1106",
        "Job Role Name": "Community Sports Coach",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1386,
        "SSC name": "Sports, Physical Education, Fitness and Leisure Sector Skill Council",
        "QP Code": "SPF/Q4004",
        "Job Role Name": "Early Years Physical Activity Facilitator",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1387,
        "SSC name": "Sports, Physical Education, Fitness and Leisure Sector Skill Council",
        "QP Code": "SPF/Q4005",
        "Job Role Name": "Primary Years Physical Activity Facilitator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1388,
        "SSC name": "Domestic Workers Sector Skill Council",
        "QP Code": "DWC/Q0301",
        "Job Role Name": "Caregiver  Persons with Disabilities (Non Clinical)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1389,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1603",
        "Job Role Name": "Export Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1390,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1215",
        "Job Role Name": "Online Sample Designer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1391,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1104",
        "Job Role Name": "Assistant Facade Installer",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1392,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1801",
        "Job Role Name": "Sampling Coordinator",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1393,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q2201",
        "Job Role Name": "Factory Compliance Auditor",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1394,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1105",
        "Job Role Name": "Doors & Windows Fixer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1395,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1501",
        "Job Role Name": "Garment Cutter (CAM)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1396,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1106",
        "Job Role Name": "Facade Installer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1397,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1111",
        "Job Role Name": "Foreman - False Ceiling and Dry wall Installer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1398,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0201",
        "Job Role Name": "Layerman",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1399,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1207",
        "Job Role Name": "Plasma Cutter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1400,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0911",
        "Job Role Name": "Merchandiser-Made-Ups & Home Furnishing",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1401,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q2001",
        "Job Role Name": "Industrial Engineer (IE) Executive",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1402,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1206",
        "Job Role Name": "Fabricator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1403,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1901",
        "Job Role Name": "Machine Maitenance Mechanic- Sewing Machine",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1404,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0101",
        "Job Role Name": "Fabric Checker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1405,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1004",
        "Job Role Name": "Supervisor - Roads & Runways",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1406,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1920",
        "Job Role Name": "Record Keeper",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1407,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1102",
        "Job Role Name": "Helper Facade Installer",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1408,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1701",
        "Job Role Name": "Quality Assessor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1409,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1101",
        "Job Role Name": "Advance Pattern Maker(CAD/CAM)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1410,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0615",
        "Job Role Name": "Processing Supervisor (Dyeing & Printing)",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1411,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0920",
        "Job Role Name": "Sourcing Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1412,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1401",
        "Job Role Name": "QC Executive -Sewing Line",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1413,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1220",
        "Job Role Name": "Assistant Designer-Home Furnishing",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1414,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q1230",
        "Job Role Name": "Assistant Designer-Made Ups",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1415,
        "SSC name": "Apparel, Madeups & Home Furnishing  Sector Skill Council",
        "QP Code": "AMH/Q0601",
        "Job Role Name": "Line Supervisor Stitching",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1416,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0703",
        "Job Role Name": "Rigger - Precast Erection",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1417,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0801",
        "Job Role Name": "Assistant Technician - Prestress",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1418,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0706",
        "Job Role Name": "Chargehand - Precast Erection",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1419,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0705",
        "Job Role Name": "Chargehand - Structural Erection",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1420,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1301",
        "Job Role Name": "Draughtsman",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1421,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1003",
        "Job Role Name": "Foreman - Roads & Runways",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1422,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0505",
        "Job Role Name": "Foreman - Painting & Decorating",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1423,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0308",
        "Job Role Name": "Foreman Formwork",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1424,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q1101",
        "Job Role Name": "Helper Interior Finishes",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1425,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0105",
        "Job Role Name": "Mason Concrete",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1426,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0605",
        "Job Role Name": "Supervisor - Electrical Works",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1427,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0709",
        "Job Role Name": "Supervisor - Erection",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1428,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0710",
        "Job Role Name": "Supervisor - Piling",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1429,
        "SSC name": "Construction Skill Development Council of India",
        "QP Code": "CON/Q0802",
        "Job Role Name": "Technician - Prestress",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1430,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q8301",
        "Job Role Name": "Tape Winder",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1431,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4601",
        "Job Role Name": "Canine Breeder",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1432,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4602",
        "Job Role Name": "Canine Trainer and Handler",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1433,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4603",
        "Job Role Name": "Companion Animal Groomer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1434,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4605",
        "Job Role Name": "Stray Animal Catcher",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1435,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1205",
        "Job Role Name": "Farm Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1436,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q0402",
        "Job Role Name": "Assayer and Hallmark Administrator",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1437,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/Q9202",
        "Job Role Name": "Tarakasi Jeweller",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1438,
        "SSC name": "Gems & Jewellery Skill Council of India",
        "QP Code": "G&J/SSC/Q2212",
        "Job Role Name": "Domestic Data Entry Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1439,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q6001",
        "Job Role Name": "Geriatric Care Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1440,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q6104",
        "Job Role Name": "Duty Manager (Patient Relation Services)",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1441,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5103",
        "Job Role Name": "General Duty Assistant-Advanced",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1442,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q6105",
        "Job Role Name": "Pradhan Mantri Arogya Mitra",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1443,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q0601",
        "Job Role Name": "Radiation Therapy Technologist",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1444,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q0401",
        "Job Role Name": "Histotechnician",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1445,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q3602",
        "Job Role Name": "Kshara Karma Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1446,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q6106",
        "Job Role Name": "Healthcare Quality Assurance Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1447,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7902",
        "Job Role Name": "Twister cum Doubler - Handloom",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1448,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7304",
        "Job Role Name": "Hand Operated Knitting Machine Operator (Circular & Flat)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1449,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7402",
        "Job Role Name": "Kalamkari Artisan",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1450,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7404",
        "Job Role Name": "Ikkat Artisan",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1451,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7307",
        "Job Role Name": "Loin Loom Weaver",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1452,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4803",
        "Job Role Name": "Machine Operator  Plastics Processing",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1453,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4102",
        "Job Role Name": "Machine Operator    Plastic Blow Moulding",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1454,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4902",
        "Job Role Name": "Machine Operator  Plastics Recycling",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1455,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4703",
        "Job Role Name": "Advance Plastics Mould Manufacturer (Level 4)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1456,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4805",
        "Job Role Name": "Maintenance of Plastic Machinery - Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1457,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4402",
        "Job Role Name": "Plastics Product & Mould Designer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1458,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0107",
        "Job Role Name": "Jute Selector cum Assorter",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1459,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0108",
        "Job Role Name": "Jute Carding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1460,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0109",
        "Job Role Name": "Gill box draw frame machineoperator - Jute/ Wool",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1461,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0304",
        "Job Role Name": "Jute Weft Winding Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1462,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0901",
        "Job Role Name": "Ginning Helper",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1463,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0902",
        "Job Role Name": "Assistant Cotton Grader (Ginning)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1464,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0903",
        "Job Role Name": "Assistant Ginning Fitter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1465,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0904",
        "Job Role Name": "Traditional Bale Press Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1466,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2104",
        "Job Role Name": "Jute Beaming Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1467,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q8401",
        "Job Role Name": "Circular loom operator (Shuttle type)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1468,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q8201",
        "Job Role Name": "Tape Plant Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1469,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0109",
        "Job Role Name": "Retail Sales Specialist cum Cashier",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1470,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4303",
        "Job Role Name": "Plastic Machine Operator - Tool Room",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1471,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4807",
        "Job Role Name": "Plastics Product Manufacturing Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1472,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4806",
        "Job Role Name": "Plastic FRP- Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1473,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4804",
        "Job Role Name": "Machine Operator  Plastics Sacks",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1474,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q5002",
        "Job Role Name": "Testing & Quality Control for Plastic Materials & Products  Supervisor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1475,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4602",
        "Job Role Name": "Machine Operator  Plastics Extrusion",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1476,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4202",
        "Job Role Name": "Machine Operator & Programmer  Plastic CNC Lathe",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1477,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4502",
        "Job Role Name": "Machine Operator    Plasctic Injection Moulding",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1478,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4302",
        "Job Role Name": "Machine Operator & Programmer  Plastic CNC Milling",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1479,
        "SSC name": "Rubber Skill Development Council",
        "QP Code": "RSC/Q4704",
        "Job Role Name": "Plastics Mould Manufacturer (Level  4)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1480,
        "SSC name": "Electronic Sector Skill Council of India",
        "QP Code": "ELE/Q7304",
        "Job Role Name": "Energy Meter Assembly Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1481,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7807",
        "Job Role Name": "Agri-Clinic & Agri-Business Centre Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1482,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4604",
        "Job Role Name": "Zoo Animal keeper",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1483,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4606",
        "Job Role Name": "Laboratory Animal Attendant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1484,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q2801",
        "Job Role Name": "Casting Operator (Metal Handicrafts)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1485,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q0301",
        "Job Role Name": "Mixing operator (Ceramics)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1486,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q1102",
        "Job Role Name": "Final Product Maker (Fashion Jewellery)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1487,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q9801",
        "Job Role Name": "Merchandiser",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1488,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q1101",
        "Job Role Name": "Stringing/Beading Artisan (Fashion Jewellery)",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1489,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q7705",
        "Job Role Name": "Crochet Lace Tailor",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1490,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q1201",
        "Job Role Name": "Quality Checker (Fashion Jewellery)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1491,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q0201",
        "Job Role Name": "Modeller (Ceramics)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1492,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q7001",
        "Job Role Name": "Engraving/ Carving/ Etching Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1493,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q1001",
        "Job Role Name": "Quality Check Technician (Ceramics)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1494,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q7704",
        "Job Role Name": "Master Crochet Lace Maker",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1495,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q0802",
        "Job Role Name": "Sketching and painting artisan (Ceramics)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1496,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q5702",
        "Job Role Name": "Carpet Weaver  Tufted",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1497,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q7301",
        "Job Role Name": "Traditional Hand Embroiderer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1498,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q5701",
        "Job Role Name": "Carpet Weaver  Knotted",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1499,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q1502",
        "Job Role Name": "Carving Artisan (Stonecraft)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1500,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q7703",
        "Job Role Name": "Hand Crochet Lace Maker",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1501,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q7403",
        "Job Role Name": "Jute Products Stitching Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1502,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q3101",
        "Job Role Name": "Painter (Metal Handicrafts)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1503,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q7404",
        "Job Role Name": "Jute Screen Printer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1504,
        "SSC name": "Handicrafts and Carpet Sector Skill Council",
        "QP Code": "HCS/Q7201",
        "Job Role Name": "Hand Block Printer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1505,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q5207",
        "Job Role Name": "Jigger machine operator (Solar power drive attachment)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1506,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q2209",
        "Job Role Name": "Power Loom Operator (Solar power drive attachment)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1507,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q0204",
        "Job Role Name": "Jute spinning Sardar (Jobber) cum Jr. Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1508,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7305",
        "Job Role Name": "Two shaft Handloom Weaver (Solar power drive attachment)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1509,
        "SSC name": "Textile Sector Skill Council",
        "QP Code": "TSC/Q7901",
        "Job Role Name": "Hand Spinning Operator",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1510,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0303",
        "Job Role Name": "Service Fulfillment Executive",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1511,
        "SSC name": "Retailers Association\u2019s Skill Council of India",
        "QP Code": "RAS/Q0108",
        "Job Role Name": "Retail Associate cum Cashier",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1512,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1101",
        "Job Role Name": "Washer",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1513,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q6807",
        "Job Role Name": "Automation Specialist",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1514,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q4401",
        "Job Role Name": "Plastic Moulding Operator/Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1515,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q1421",
        "Job Role Name": "Automotive Washer",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1516,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0201",
        "Job Role Name": "Soyabean Cultivator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1517,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q5102",
        "Job Role Name": "Computer Aided Test Executive",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1518,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q8103",
        "Job Role Name": "Product Design Manager Level7",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1519,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q8102",
        "Job Role Name": "Product Design Engineer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1520,
        "SSC name": "Automotive Skills Development Council",
        "QP Code": "ASC/Q8201",
        "Job Role Name": "Draughtsman",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1521,
        "SSC name": "Management & Entrepreneurship and Professional Skills Council",
        "QP Code": "MEP/Q7301",
        "Job Role Name": "Fire-fighter",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1522,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1107",
        "Job Role Name": "Agriculture Machinery Demonstrator",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1523,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4204",
        "Job Role Name": "Farm Workshop Foreman/ Supervisor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1524,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4205",
        "Job Role Name": "Chilling Plant Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1525,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q5004",
        "Job Role Name": "Deep Sea Fisher",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1526,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1109",
        "Job Role Name": "Farm Workshop Foreman/ Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1527,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q7806",
        "Job Role Name": "Group Farming Practitioner",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1528,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q8101",
        "Job Role Name": "Plant Tissue Culture Technician",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1529,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4801",
        "Job Role Name": "Veterinary Field Assistant",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1530,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q6607",
        "Job Role Name": "Watershed Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1531,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q4201",
        "Job Role Name": "Milk Procurement & Input Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1532,
        "SSC name": "Telecom Sector Skill Council",
        "QP Code": "TEL/Q0100",
        "Job Role Name": "Customer Care Executive-Call Center",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1533,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q0307",
        "Job Role Name": "Food & Beverage Service Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1534,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q1004",
        "Job Role Name": "Horticulturist-Protected Cultivation",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1535,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0404",
        "Job Role Name": "Vegetable Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1536,
        "SSC name": "Agriculture Skill Council of India",
        "QP Code": "AGR/Q0309",
        "Job Role Name": "Tropical/Subtropical Fruit Grower",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1537,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5604",
        "Job Role Name": "COVID Frontline Worker (Medical Equipment Support)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1538,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5105",
        "Job Role Name": "COVID Frontline Worker (Home Care Support)",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1539,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q2303",
        "Job Role Name": "COVID Frontline Worker (Emergency Care Support)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1540,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q0502",
        "Job Role Name": "COVID Frontline Worker (Sample Collection Support)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1541,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5605",
        "Job Role Name": "COVID Frontline Worker (Advanced Care Support)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1542,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5104",
        "Job Role Name": "COVID Frontline Worker (Basic Care Support)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1543,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5501",
        "Job Role Name": "Medical Record Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1544,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q1005",
        "Job Role Name": "Commercial Vehicle Driver - LMO",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1545,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0108",
        "Job Role Name": "Operator- Conventional Milling",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1546,
        "SSC name": "Sports, Physical Education, Fitness & Leisure Skills Council (SPEFL-SC)",
        "QP Code": "SPF/Q1108",
        "Job Role Name": "Fitness Centre  Head",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1547,
        "SSC name": "Sports, Physical Education, Fitness & Leisure Skills Council (SPEFL-SC)",
        "QP Code": "SPF/Q1111",
        "Job Role Name": "Strength and Conditioning Coach",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1548,
        "SSC name": "Sports, Physical Education, Fitness & Leisure Skills Council (SPEFL-SC)",
        "QP Code": "SPF/Q1110",
        "Job Role Name": "Group Fitness  Trainer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1549,
        "SSC name": "Sports, Physical Education, Fitness & Leisure Skills Council (SPEFL-SC)",
        "QP Code": "SPF/Q1109",
        "Job Role Name": "Personal Fitness  Trainer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1550,
        "SSC name": "Electronics Sector Skills Council of India",
        "QP Code": "ELE/Q7804",
        "Job Role Name": "PCB Assembly Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1551,
        "SSC name": "Automotive",
        "QP Code": "ASC/Q1106",
        "Job Role Name": "Customer Relationship Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1552,
        "SSC name": "Automotive",
        "QP Code": "ASC/Q1010",
        "Job Role Name": "Sales Executive-Dealership",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1553,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q2708",
        "Job Role Name": "Pastry/Bakery Commis",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1554,
        "SSC name": "Tourism and Hospitality Skill Council",
        "QP Code": "THC/Q8701",
        "Job Role Name": "Nature Guide",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1555,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0109",
        "Job Role Name": "Operator -Conventional Surface Grinding Machines",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1556,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q0104-SI001",
        "Job Role Name": "Lead Carpenter - Wooden Furniture",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1557,
        "SSC name": "Furniture and Fittings Skill Council",
        "QP Code": "FFS/Q5103-SI001",
        "Job Role Name": "Lead Assembler - Modular Furniture",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1558,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q2604",
        "Job Role Name": "Training Centre Manager",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1559,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q2903",
        "Job Role Name": "Assessment Designer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1560,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q2901",
        "Job Role Name": "Instructional Designer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1561,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q2602",
        "Job Role Name": "Master Trainer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1562,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q1201",
        "Job Role Name": "Paralegal Associate - Legal Documentation",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1563,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q0201",
        "Job Role Name": "Secretary",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1564,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q0701",
        "Job Role Name": "HR Executive - Payroll and Employee Data Management",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1565,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q0202",
        "Job Role Name": "Office Assistant",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1566,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q0210",
        "Job Role Name": "Hindi Typist",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1567,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q2801",
        "Job Role Name": "Training Coordinator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1568,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q0702",
        "Job Role Name": "Recruitment Executive - HR",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1569,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q2603",
        "Job Role Name": "Demonstrator cum Instructor",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1570,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q2902",
        "Job Role Name": "Training Materials Developer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1571,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q0209",
        "Job Role Name": "Data Quality Assurance Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1572,
        "SSC name": "Management SSC",
        "QP Code": "MEP/Q0208",
        "Job Role Name": "Survey Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1573,
        "SSC name": "SCMS (Skill council of Mining Sector)",
        "QP Code": "MIN/Q0403",
        "Job Role Name": "Dumper/Tipper Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1574,
        "SSC name": "Retailers Association's Skill Council of India",
        "QP Code": "RAS/Q0605",
        "Job Role Name": "Sales Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1575,
        "SSC name": "Logistics Skill Council",
        "QP Code": "LSC/Q1903",
        "Job Role Name": "Courier Supervisor",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1576,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q4003",
        "Job Role Name": "Yoga Wellness Trainer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1577,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q4002",
        "Job Role Name": "Assistant Yoga Instructor",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1578,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5501",
        "Job Role Name": "Medical Records Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1579,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q3005",
        "Job Role Name": "Geriatric Care Aide",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1580,
        "SSC name": "SCMS (Skill council of Mining Sector)",
        "QP Code": "MIN/Q0210",
        "Job Role Name": "Surface Miner Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1581,
        "SSC name": "SCMS (Skill council of Mining Sector)",
        "QP Code": "MIN/Q0211",
        "Job Role Name": "Assistant Support-Open Cast Mines",
        "NSQF Level": "2"
    },
    {
        "Sl No": 1582,
        "SSC name": "SCMS (Skill council of Mining Sector)",
        "QP Code": "MIN/Q0207",
        "Job Role Name": "Driver Special Vehicle (Explosive & Sprinkler)",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1583,
        "SSC name": "SCMS (Skill council of Mining Sector)",
        "QP Code": "MIN/IES/Q0101",
        "Job Role Name": "Backhoe Loader Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1584,
        "SSC name": "SCMS (Skill council of Mining Sector)",
        "QP Code": "MIN/SSC/Q2212",
        "Job Role Name": "Domestic Data Entry Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1585,
        "SSC name": "SCMS (Skill council of Mining Sector)",
        "QP Code": "MIN/IES/Q0103",
        "Job Role Name": "Excavator Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1586,
        "SSC name": "SCMS (Skill council of Mining Sector)",
        "QP Code": "MIN/ISC/Q0403",
        "Job Role Name": "Iron & Steel - Dumper Operator",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1587,
        "SSC name": "Retailers Association's Skill Council of India",
        "QP Code": "RAS/Q0402",
        "Job Role Name": "Visual Merchandiser",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1588,
        "SSC name": "Retailers Association's Skill Council of India",
        "QP Code": "RAS/Q0302",
        "Job Role Name": "Digital Cataloguer",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1589,
        "SSC name": "Retailers Association's Skill Council of India",
        "QP Code": "RAS/Q0204",
        "Job Role Name": "Business Enhancer/Multichannel Retailer",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1590,
        "SSC name": "Retailers Association's Skill Council of India",
        "QP Code": "RAS/Q0203",
        "Job Role Name": "Business Leader/Multi-outlet Retailer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1591,
        "SSC name": "Retailers Association's Skill Council of India",
        "QP Code": "RAS/Q0202",
        "Job Role Name": "Business Builder/Retailer",
        "NSQF Level": "5"
    },
    {
        "Sl No": 1592,
        "SSC name": "Retailers Association's Skill Council of India",
        "QP Code": "RAS/Q0201",
        "Job Role Name": "Individual Sales Professional",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1593,
        "SSC name": "Retailers Association's Skill Council of India",
        "QP Code": "RAS/Q0301",
        "Job Role Name": "Seller Activation Executive",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1594,
        "SSC name": "Retailers Association's Skill Council of India",
        "QP Code": "RAS/Q0107",
        "Job Role Name": "Retail Store Manager",
        "NSQF Level": "7"
    },
    {
        "Sl No": 1595,
        "SSC name": "IT-ITeS SSC NASSCOM",
        "QP Code": "SSC/Q8303",
        "Job Role Name": "Cloud Application Developer",
        "NSQF Level": "6"
    },
    {
        "Sl No": 1596,
        "SSC name": "Capital Goods Skill Council",
        "QP Code": "CSC/Q0203",
        "Job Role Name": "Oxy Fuel Gas Cutter",
        "NSQF Level": "3"
    },
    {
        "Sl No": 1597,
        "SSC name": "Healthcare Sector Skill Council",
        "QP Code": "HSS/Q5602",
        "Job Role Name": "Medical Equipment Technology Assistant",
        "NSQF Level": "4"
    },
    {
        "Sl No": 1598,
        "SSC name": "Skill Council for Green Jobs",
        "QP Code": "SGJ/Q8701",
        "Job Role Name": "Technician - Paper Bag Manufacturing",
        "NSQF Level": "3"
    }
];

export default courses;