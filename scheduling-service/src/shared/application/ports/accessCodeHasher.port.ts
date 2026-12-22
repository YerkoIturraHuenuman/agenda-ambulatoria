export abstract class AccessCodeHasherPort {
  abstract hash(code: string): Promise<string>;
  abstract verify(code: string, stored: string | null): Promise<boolean>;
}
