interface ProfileTabPlaceholderProps {
    title: string;
    description: string;
}

export default function ProfileTabPlaceholder({
    title,
    description,
}: ProfileTabPlaceholderProps) {
    return (
        <section
            aria-labelledby="profile-tab-title"
            className="py-8 text-center sm:py-12"
        >
            <h2
                className="text-lg font-bold text-heading sm:text-xl"
                id="profile-tab-title"
            >
                {title}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-foreground-secondary">
                {description}
            </p>
        </section>
    );
}
