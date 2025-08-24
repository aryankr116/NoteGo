package des

import (
	"encoding/binary"
	"errors"
)

// Package-level DES key and IV (each must be exactly 8 bytes)
var (
	key []byte
	iv  []byte
)

// SetKeyIV registers the DES key and IV for all Encrypt/Decrypt calls.
// Both k and i must be exactly 8 bytes long.
func SetKeyIV(k, i []byte) {
	key = k
	iv = i
}

// DES tables
var (
	ipTable = [64]int{
		58, 50, 42, 34, 26, 18, 10, 2,
		60, 52, 44, 36, 28, 20, 12, 4,
		62, 54, 46, 38, 30, 22, 14, 6,
		64, 56, 48, 40, 32, 24, 16, 8,
		57, 49, 41, 33, 25, 17, 9, 1,
		59, 51, 43, 35, 27, 19, 11, 3,
		61, 53, 45, 37, 29, 21, 13, 5,
		63, 55, 47, 39, 31, 23, 15, 7,
	}
	fpTable = [64]int{
		40, 8, 48, 16, 56, 24, 64, 32,
		39, 7, 47, 15, 55, 23, 63, 31,
		38, 6, 46, 14, 54, 22, 62, 30,
		37, 5, 45, 13, 53, 21, 61, 29,
		36, 4, 44, 12, 52, 20, 60, 28,
		35, 3, 43, 11, 51, 19, 59, 27,
		34, 2, 42, 10, 50, 18, 58, 26,
		33, 1, 41, 9, 49, 17, 57, 25,
	}
	eTable = [48]int{
		32, 1, 2, 3, 4, 5, 4, 5, 6, 7, 8, 9,
		8, 9, 10, 11, 12, 13, 12, 13, 14, 15, 16, 17,
		16, 17, 18, 19, 20, 21, 20, 21, 22, 23, 24, 25,
		24, 25, 26, 27, 28, 29, 28, 29, 30, 31, 32, 1,
	}
	pTable = [32]int{
		16, 7, 20, 21, 29, 12, 28, 17,
		1, 15, 23, 26, 5, 18, 31, 10,
		2, 8, 24, 14, 32, 27, 3, 9,
		19, 13, 30, 6, 22, 11, 4, 25,
	}
	sBoxes = [8][4][16]int{
		{{14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7},
			{0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8},
			{4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0},
			{15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13}},
		{{15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10},
			{3, 13, 4, 7, 15, 2, 8, 14, 12, 0, 1, 10, 6, 9, 11, 5},
			{0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15},
			{13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9}},
		{{10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8},
			{13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1},
			{13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7},
			{1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12}},
		{{7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15},
			{13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9},
			{10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4},
			{3, 15, 0, 6, 10, 1, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14}},
		{{2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9},
			{14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6},
			{4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14},
			{11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3}},
		{{12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11},
			{10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8},
			{9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6},
			{4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13}},
		{{4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1},
			{13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6},
			{1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2},
			{6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12}},
		{{13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7},
			{1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2},
			{7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8},
			{2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11}},
	}
	pc1 = [56]int{
		57, 49, 41, 33, 25, 17, 9, 1, 58, 50, 42, 34, 26, 18,
		10, 2, 59, 51, 43, 35, 27, 19, 11, 3, 60, 52, 44, 36,
		63, 55, 47, 39, 31, 23, 15, 7, 62, 54, 46, 38, 30, 22,
		14, 6, 61, 53, 45, 37, 29, 21, 13, 5, 28, 20, 12, 4,
	}
	pc2 = [48]int{
		14, 17, 11, 24, 1, 5, 3, 28, 15, 6, 21, 10,
		23, 19, 12, 4, 26, 8, 16, 7, 27, 20, 13, 2,
		41, 52, 31, 37, 47, 55, 30, 40, 51, 45, 33, 48,
		44, 49, 39, 56, 34, 53, 46, 42, 50, 36, 29, 32,
	}
	keyShifts = [16]int{1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1}
)

// permute bits of `in` according to `table`
func permute(in uint64, table []int) uint64 {
	var out uint64
	for i, pos := range table {
		if (in>>(64-pos))&1 == 1 {
			out |= 1 << (uint(len(table) - 1 - i))
		}
	}
	return out
}

// splitBlock splits a 64-bit block into two 32-bit halves
func splitBlock(block uint64) (uint32, uint32) {
	return uint32(block >> 32), uint32(block)
}

// rotate-left 28-bit value
func rot28(x uint32, n int) uint32 {
	return ((x << n) | (x >> (28 - n))) & 0x0FFFFFFF
}

// generateSubkeys derives 16 48-bit subkeys from the 64-bit key
func generateSubkeys(keyUint uint64) [16]uint64 {
	// PC1 permutation
	var permKey uint64
	for i, bit := range pc1 {
		if (keyUint>>(64-bit))&1 == 1 {
			permKey |= 1 << (55 - i)
		}
	}
	// split into C and D
	C := uint32(permKey >> 28)
	D := uint32(permKey & 0x0FFFFFFF)

	var subkeys [16]uint64
	for i := 0; i < 16; i++ {
		C = rot28(C, keyShifts[i])
		D = rot28(D, keyShifts[i])
		cd := (uint64(C) << 28) | uint64(D)
		// PC2 permutation
		subkeys[i] = permute(cd<<8, pc2[:])
	}
	return subkeys
}

// feistel applies the DES f-function to R with subkey K
func feistel(R uint32, K uint64) uint32 {
	var eR uint64
	for i, b := range eTable {
		if (uint64(R)>>(32-b))&1 == 1 {
			eR |= 1 << (47 - i)
		}
	}
	eR ^= K
	// S-box substitution
	var sOut uint32
	for i := 0; i < 8; i++ {
		sel := (eR >> uint(42-6*i)) & 0x3F
		row := ((sel>>5)&1)<<1 | (sel & 1)
		col := (sel >> 1) & 0xF
		val := uint32(sBoxes[i][row][col])
		sOut |= val << uint(28-4*i)
	}
	// P permutation
	return uint32(permute(uint64(sOut)<<32, pTable[:]))
}

// desBlock encrypts or decrypts a single 64-bit block
func desBlock(block uint64, subkeys [16]uint64, decrypt bool) uint64 {
	block = permute(block, ipTable[:])
	L, R := splitBlock(block)
	for i := 0; i < 16; i++ {
		k := subkeys[i]
		if decrypt {
			k = subkeys[15-i]
		}
		newR := L ^ feistel(R, k)
		L = R
		R = newR
	}
	preOut := (uint64(R) << 32) | uint64(L)
	return permute(preOut, fpTable[:])
}

// padPKCS5 pads data to a multiple of 8 bytes using PKCS#5
func padPKCS5(data []byte) []byte {
	padLen := 8 - (len(data) % 8)
	for i := 0; i < padLen; i++ {
		data = append(data, byte(padLen))
	}
	return data
}

// EncryptDES_CBC encrypts plaintext using CBC mode with the package-level key and IV
func EncryptDES_CBC(plaintext []byte) ([]byte, error) {
	if len(key) != 8 || len(iv) != 8 {
		return nil, errors.New("key and IV must be set and 8 bytes")
	}
	subkeys := generateSubkeys(binary.BigEndian.Uint64(key))
	prev := binary.BigEndian.Uint64(iv)
	plaintext = padPKCS5(plaintext)
	cipher := make([]byte, len(plaintext))
	for i := 0; i < len(plaintext); i += 8 {
		block := binary.BigEndian.Uint64(plaintext[i:i+8]) ^ prev
		enc := desBlock(block, subkeys, false)
		binary.BigEndian.PutUint64(cipher[i:], enc)
		prev = enc
	}
	return cipher, nil
}

// DecryptDES_CBC decrypts ciphertext using CBC mode with the package-level key and IV
func DecryptDES_CBC(ciphertext []byte) ([]byte, error) {
	if len(ciphertext)%8 != 0 || len(key) != 8 || len(iv) != 8 {
		return nil, errors.New("ciphertext must be multiple of 8 bytes; key and IV 8 bytes")
	}
	subkeys := generateSubkeys(binary.BigEndian.Uint64(key))
	prev := binary.BigEndian.Uint64(iv)
	plaintext := make([]byte, len(ciphertext))
	for i := 0; i < len(ciphertext); i += 8 {
		block := binary.BigEndian.Uint64(ciphertext[i : i+8])
		dec := desBlock(block, subkeys, true)
		plainBlock := dec ^ prev
		binary.BigEndian.PutUint64(plaintext[i:], plainBlock)
		prev = block
	}
	// strip PKCS#5 padding with validation
	padLen := int(plaintext[len(plaintext)-1])
	if padLen < 1 || padLen > 8 || padLen > len(plaintext) {
		return nil, errors.New("invalid PKCS#5 padding")
	}
	return plaintext[:len(plaintext)-padLen], nil
}
