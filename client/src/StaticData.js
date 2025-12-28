// ONLY THESE ARE STATIC - Club name, adminId, email, password
export const staticClubs = [
    {
      id: 1,
      name: "Tech Club",
      adminId: "TECH001",
      email: "tech.admin@gla.ac.in",
      password: "tech@123"
    },
    {
      id: 2,
      name: "Cultural Society", 
      adminId: "CULT001",
      email: "cultural.admin@gla.ac.in",
      password: "cult@123"
    },
    {
      id: 3,
      name: "Sports Committee",
      adminId: "SPORT001", 
      email: "sports.admin@gla.ac.in",
      password: "sport@123"
    }
  ];
  
  export const validateAdminLogin = (email, password) => {
    const admin = staticClubs.find(club => 
      club.email === email && club.password === password
    );
    return admin ? { clubId: admin.id, clubName: admin.name, adminId: admin.adminId } : null;
  };
  