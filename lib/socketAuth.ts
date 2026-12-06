export function socketAuth(done: (auth: Record<string, string | null>) => void) {
  done({
    token: localStorage.getItem('token'),
    sessionToken: localStorage.getItem('sessionToken'),
  });
}
