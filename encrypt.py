#!/usr/bin/env python3
"""
Перешифровка скрытых данных для сайта поздравления.

Цепочка:
  1. index.html    — видео называет 5 цифр = пароль
  2. coords.html   — координаты XOR+base64, ключ = пароль из видео;
                     + код №1 (найденный по координатам)
  3. palazzo.html  — код №2 (найденный в Pallazo) + скачивание PDF

Запуск:
    python3 encrypt.py "пароль(5 цифр)" "код1" "код2"

Например:
    python3 encrypt.py "48261" "72915" "35840"

Скрипт выведет значения всех констант для index.html и coords.html.
Проверка вводов в браузере — по SHA-256; расшифровка координат — XOR.
"""
import base64
import hashlib
import sys

COORDS = "53.948406, 27.612718"


def xor_b64(text: str, key_bytes: bytes) -> str:
    data = text.encode("utf-8")
    enc = bytes(data[i] ^ key_bytes[i % len(key_bytes)] for i in range(len(data)))
    return base64.b64encode(enc).decode()


def main():
    if len(sys.argv) == 4:
        password, code1, code2 = sys.argv[1], sys.argv[2], sys.argv[3]
    else:
        password = input("Пароль (5 цифр из видео): ").strip()
        code1 = input("Код №1 (найденный по координатам): ").strip()
        code2 = input("Код №2 (найденный в Pallazo): ").strip()
    if not password or not code1 or not code2:
        print("Ни один параметр не может быть пустым.")
        sys.exit(1)

    p_b = password.encode("utf-8")

    print("\nСкопируйте эти значения в страницы сайта:")
    print("--- index.html ---")
    print(f'VIDEO_CODE  = "{password}"')
    print(f'PASS_HASH    = "{hashlib.sha256(p_b).hexdigest()}"')
    print("--- coords.html ---")
    print(f'PASS_HASH     = "{hashlib.sha256(p_b).hexdigest()}"')
    print(f'COORDS_ENC_B64 = "{xor_b64(COORDS, p_b)}"')
    print(f'CODE1_HASH    = "{hashlib.sha256(code1.encode()).hexdigest()}"')
    print("--- palazzo.html ---")
    print(f'CODE2_HASH    = "{hashlib.sha256(code2.encode()).hexdigest()}"')

    # самопроверка
    enc = base64.b64decode(xor_b64(COORDS, p_b))
    dec = bytes(enc[i] ^ p_b[i % len(p_b)] for i in range(len(enc))).decode("utf-8")
    assert dec == COORDS, f"Проверка координат не прошла: {dec}"
    print("\nПроверка расшифровки координат: OK")


if __name__ == "__main__":
    main()
