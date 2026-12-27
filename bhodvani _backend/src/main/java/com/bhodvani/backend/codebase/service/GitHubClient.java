package com.bhodvani.backend.codebase.service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.ZipInputStream;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class GitHubClient {

    public record Source(List<String> chunks, int filesRead, int filesSkipped) {
    }

    private record File(String path, String text) {
    }

    private final RestClient client = RestClient.builder()
            .baseUrl("https://api.github.com")
            .requestFactory(new SimpleClientHttpRequestFactory())
            .defaultHeader("User-Agent", "bodhvani")
            .build();

    public Source read(String owner, String repo) {
        return client.get()
                .uri("/repos/{owner}/{repo}/zipball", owner, repo)
                .exchange((request, response) -> {
                    if (!response.getStatusCode().is2xxSuccessful()) {
                        throw new IOException("GitHub returned " + response.getStatusCode());
                    }
                    return parse(new ZipInputStream(response.getBody()));
                });
    }

    private Source parse(ZipInputStream zip) throws IOException {
        var files = new ArrayList<File>();
        int skipped = 0, total = 0, seen = 0;
        for (var e = zip.getNextEntry(); e != null && seen++ < 3000; e = zip.getNextEntry()) {
            if (e.isDirectory()) continue;
            String path = e.getName().substring(e.getName().indexOf('/') + 1);
            if (!wanted(path) || total > 2_000_000) {
                skipped++;
                continue;
            }
            byte[] data = zip.readNBytes(15_000);
            total += data.length;
            files.add(new File(path, new String(data, StandardCharsets.UTF_8)));
        }

        files.sort(Comparator
                .comparing((File f) -> !f.path().toLowerCase().startsWith("readme"))
                .thenComparingLong(f -> f.path().chars().filter(c -> c == '/').count()));

        var chunks = new ArrayList<String>();
        var chunk = new StringBuilder();
        int read = 0;
        for (File f : files) {
            if (chunk.length() + f.text().length() > 20_000 && !chunk.isEmpty()) {
                chunks.add(chunk.toString());
                chunk.setLength(0);
            }
            if (chunks.size() == 10) break;
            chunk.append("\n=== ").append(f.path()).append(" ===\n").append(f.text());
            read++;
        }
        if (!chunk.isEmpty() && chunks.size() < 10) chunks.add(chunk.toString());
        return new Source(chunks, read, skipped + files.size() - read);
    }

    private boolean wanted(String path) {
        String p = path.toLowerCase();
        return p.matches(".*\\.(java|kt|py|js|jsx|ts|tsx|go|rs|c|h|cpp|cs|rb|php|swift|sql"
                + "|md|xml|yml|yaml|json|toml|gradle|properties|html|css|sh)")
                && !p.matches("(.*/)?(node_modules|target|dist|build)/.*")
                && !p.matches(".*(\\.env|secret|credential|package-lock\\.json).*");
    }
}