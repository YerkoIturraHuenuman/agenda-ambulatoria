export abstract class HumanVerificationPort {
  abstract verify(captchaToken: string | undefined): Promise<void>;
}
