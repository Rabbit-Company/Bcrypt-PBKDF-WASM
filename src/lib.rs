use bcrypt_pbkdf::bcrypt_pbkdf;
use wasm_bindgen::prelude::*;
use zeroize::Zeroizing;

/// OpenSSH's bcrypt PBKDF, which is distinct from the bcrypt password hash.
#[wasm_bindgen]
pub fn derive(
    password: &[u8],
    salt: &[u8],
    rounds: u32,
    length: usize,
) -> Result<Vec<u8>, JsValue> {
    if password.is_empty()
        || salt.is_empty()
        || !(1..=1_048_576).contains(&rounds)
        || !(1..=1024).contains(&length)
    {
        return Err(JsValue::from_str("invalid bcrypt PBKDF parameters"));
    }

    let mut output = Zeroizing::new(vec![0; length]);
    bcrypt_pbkdf(password, salt, rounds, &mut output)
        .map_err(|_| JsValue::from_str("bcrypt PBKDF failed"))?;
    Ok(output.to_vec())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn openssh_vector() {
        let output = derive(b"password", b"salt", 4, 32).unwrap();
        assert_eq!(
            output,
            [
                0x5b, 0xbf, 0x0c, 0xc2, 0x93, 0x58, 0x7f, 0x1c, 0x36, 0x35, 0x55, 0x5c, 0x27, 0x79,
                0x65, 0x98, 0xd4, 0x7e, 0x57, 0x90, 0x71, 0xbf, 0x42, 0x7e, 0x9d, 0x8f, 0xbe, 0x84,
                0x2a, 0xba, 0x34, 0xd9,
            ]
        );
        assert_eq!(output, derive(b"password", b"salt", 4, 32).unwrap());
        assert_ne!(output, derive(b"password2", b"salt", 4, 32).unwrap());
    }
}
