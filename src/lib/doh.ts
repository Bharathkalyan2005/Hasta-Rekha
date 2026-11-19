// Custom fetch for Neon serverless queries.
// The local router DNS refuses *.neon.tech lookups, so we resolve
// hostnames through public resolvers (8.8.8.8 / 1.1.1.1) directly.
import { Resolver, lookup as dnsLookup } from "node:dns";
import { Agent, fetch as undiciFetch } from "undici";

const resolver = new Resolver();
resolver.setServers(["8.8.8.8", "1.1.1.1"]);

function publicLookup(
  hostname: string,
  options: any,
  callback: (err: NodeJS.ErrnoException | null, address?: any, family?: number) => void
) {
  resolver.resolve4(hostname, (err, addresses) => {
    if (err || !addresses || addresses.length === 0) {
      // fall back to system DNS (covers non-neon hosts / IPv6-only)
      return dnsLookup(hostname, options, callback as any);
    }
    if (options?.all) {
      callback(null, addresses.map((a) => ({ address: a, family: 4 })));
    } else {
      callback(null, addresses[0], 4);
    }
  });
}

const agent = new Agent({ connect: { lookup: publicLookup as any } });

export function dohFetch(input: any, init?: any): Promise<Response> {
  return undiciFetch(input, { ...init, dispatcher: agent }) as unknown as Promise<Response>;
}
