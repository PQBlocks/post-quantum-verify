export type Algorithm = 'ML-DSA-44' | 'ML-DSA-65' | 'ML-DSA-87';
export interface Pin {
  algorithm: Algorithm;
  publicKey: Uint8Array;
}
export interface SignatureInput extends Pin {
  signature: Uint8Array;
  message: Uint8Array;
  context?: Uint8Array;
}
export interface ArtifactInput extends Pin {
  ed25519PublicKey: Uint8Array;
  signatures: readonly [Uint8Array, Uint8Array];
  payloadType: string;
  payload: Uint8Array;
}
/** Pure FIPS 204 verification. Reject the input on false or an exception. */
export declare function verifySignature(input: SignatureInput): Promise<boolean>;
/** Both pinned keys must verify signatures over the same DSSEv1 PAE. */
export declare function verifyArtifact(input: ArtifactInput): Promise<boolean>;
