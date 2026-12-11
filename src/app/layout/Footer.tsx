export const Footer = () => {
    return (
        <footer className="mt-auto border-t bg-muted py-10">
            <div className="container flex flex-col md:flex-row justify-between items-center">
                <span className="text-2xl font-bold tracking-tight text-primary">Pixel Food</span>
                <span className="flex gap-4 text-sm text-muted-foreground">
                    <span>Privacy Policy</span>
                    <span>Terms of Service</span>
                </span>
            </div>
        </footer>
    );
};
