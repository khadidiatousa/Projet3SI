const bcrypt = require('bcrypt');
const fs = require('fs');

async function hashPasswords() {
    console.log('🔐 Hachage des mots de passe...');
    
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash('12345678', saltRounds);
    
    const data = {
        "users": [
            {
                "id": 1,
                "email": "khadsall@test.com",
                "password": hashedPassword,
                "role": "administrateur",
                "mfaEnabled": true,
                "mfaSecret": null
            },
            {
                "id": 2,
                "email": "khaddiop@test.com",
                "password": hashedPassword,
                "role": "service_client",
                "mfaEnabled": false,
                "mfaSecret": null
            },
            {
                "id": 3,
                "email": "adamniag@test.com",
                "password": hashedPassword,
                "role": "utilisateur_externe",
                "mfaEnabled": false,
                "mfaSecret": null
            }
        ],
        "roles": {
            "administrateur": ["read_all", "write_all", "delete_all", "manage_users", "read_client_data", "update_client_data", "enable_mfa", "disable_mfa"],
            "service_client": ["read_client_data", "update_client_data", "enable_mfa"],
            "utilisateur_externe": ["read_public_data", "enable_mfa"]
        }
    };
    
    fs.writeFileSync('./data/data.json', JSON.stringify(data, null, 2));
    console.log('✅ Mots de passe hashés avec succès !');
    console.log('💡 Hash utilisé:', hashedPassword.substring(0, 20) + '...');
}

hashPasswords();
