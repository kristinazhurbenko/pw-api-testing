

export class APILogger {
    private recentLogs: any[] = [];

    logRequest(method: string, url: string, headers: Record<string, string>, body?: any): void {
        const logEntry = {
            timestamp: new Date().toISOString(),
            method,
            url,
            headers,
            body,
        };
        this.recentLogs.push({ type: 'Request Details', data: logEntry });
    }

    logResponse(status: number, body?: any): void {
        const logEntry = {
            timestamp: new Date().toISOString(),
            status,
            body,
        };
        this.recentLogs.push({ type: 'Response Details', data: logEntry });
    }

    getRecentLogs(): string {
        const logs = this.recentLogs.map(log => {
            
            return `=======${log.type}========\n${JSON.stringify(log.data, null, 4)}`;
        }).join('\n\n');
        return logs;
    }
}