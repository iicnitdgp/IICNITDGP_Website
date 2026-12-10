import React, { useState, useEffect } from "react";
import TeamCard from "../../component/TeamCard/Card";
import styles from "./styles/team.module.scss";
import apiService from "../../services/apiService";

const Team = () => {
        // Designation order for sorting within each group
    // Designation order for sorting within each group (exact matches first, then keyword matches)
    const designationOrder = [
        // Exact matches (these always come first)
        "president",
        "convenor",
        "treasurer",
        "assistent treasurer",
        "student convener",
        "innovation coordinator",
        "internship coordinator",
        "start-up coordinator",
        "ipr coordinator",
        "website coordinator",
        "content head",
        "social media head",
        // Keyword matches (these come after all exact matches)
        "web", // anything related to website/web development
        "graphic", // anything related to graphic design
        "video",   // anything related to video
        "content"  // anything related to content
    ];

    // Helper: returns [orderIndex, isExactMatch] for sorting
    // Types that should always come last if not a defined designation/keyword
    const alwaysLastRegex = [
        /\bfaculty\b/i,
        /assistant professor/i,
        /student council/i,
        /student volunteer/i,
        /advisor/i,
        /mentor/i,
        /\bother\b/i,
        /\bmember\b/i
    ];

    function getDesignationOrder(designation = "", type = "") {
        // 0. If both designation and type are empty/undefined, put at the very end
        if (!designation && !type) return [20000, false];
        // 1. Check for exact match (highest priority)
        const lower = (designation || "").trim().toLowerCase();
        for (let i = 0; i < 12; i++) {
            if (lower === designationOrder[i]) return [i, true];
        }
        // 2. Check for keyword/regex match (lower priority)
        const regexMap = [
            /web(\s|$|site|dev|developer|development|team|member)/i,
            /graphic(\s|$|design|designer|designing|team|member)/i,
            /video(\s|$|edit|editor|editing|production|team|member)?/i,
            /content(\s|$|writer|creation|creator|manager|team|member)?/i
        ];
        for (let j = 0; j < regexMap.length; j++) {
            if (regexMap[j].test(designation)) return [12 + j, false];
        }
        // 3. If designation or type matches any alwaysLastRegex, put after all designations/keywords and unknowns
        if (alwaysLastRegex.some(rgx => rgx.test(designation) || rgx.test(type))) return [10000, false];
        // 4. If not found, put at the end (but before alwaysLastTypes and truly undefined)
        return [999, false];
    }
    const [selectedType, setSelectedType] = useState("All");
    const [showFilters] = useState(true); // State for showing filters
    const [allMembers, setAllMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    useEffect(() => {
        const fetchTeamData = async () => {
            try {
                setLoading(true);
                setError("");
                const response = await apiService.request('/team-members?limit=100');
                const data = await response.json();
                if (!response.ok || !data.success || !Array.isArray(data.users)) {
                    throw new Error("Unable to load team members");
                }
                setAllMembers(data.users.filter(Boolean).map(user => ({
                    id: user._id,
                    name: user.name,
                    role: user.designation || user.type || 'Member',
                    img: user.photo || 'https://via.placeholder.com/150',
                    type: user.type || 'Other',
                    rank: user.rank ?? null,
                    subCategory: typeof user.subCategory === 'string' ? user.subCategory.trim() : '',
                    subCategoryRank: Number.isFinite(user.subCategoryRank) ? user.subCategoryRank : Infinity,
                    extra: {
                        linkedin: user.extra?.linkedin || "",
                        github: user.extra?.github || "",
                        designation: user.designation || user.type || 'Member'
                    }
                })));
            } catch (error) {
                console.error('Error fetching team data:', error);
                setAllMembers([]);
                setError("Unable to load team members. Please try again later.");
            } finally {
                setLoading(false);
            }
        };
        fetchTeamData();
    }, []);

    function sortMembers(a, b) {
        if (a.type === "Faculty") {
            if (a.rank != null && b.rank != null) return a.rank - b.rank;
            if (a.rank != null) return -1;
            if (b.rank != null) return 1;
        }
        const [ai, ae] = getDesignationOrder(a.extra?.designation || a.role || "", a.type);
        const [bi, be] = getDesignationOrder(b.extra?.designation || b.role || "", b.type);
        return ai - bi || Number(be) - Number(ae);
    }

    function getSubsections(members) {
        const groups = new Map();
        for (const member of members) {
            const key = member.subCategory.toLowerCase();
            if (!groups.has(key)) {
                groups.set(key, { key, title: member.subCategory, rank: Infinity, members: [] });
            }
            const group = groups.get(key);
            group.rank = Math.min(group.rank, member.subCategoryRank);
            group.members.push(member);
        }
        return [...groups.values()].sort((a, b) => {
            if (!a.key && b.key) return 1;
            if (a.key && !b.key) return -1;
            return a.rank - b.rank || 0;
        });
    }

    // Group members by type
    const groupedMembers = allMembers.reduce((acc, member) => {
        const isChairperson = member.type === "Faculty" && (
            /^chairperson(?:\s*,|\s+|$)/i.test(member.extra?.designation?.trim() || "") ||
            member.subCategory.toLowerCase() === "chairperson"
        );
        const type = isChairperson ? "Chairperson" : member.type;
        const displayMember = isChairperson ? { ...member, subCategory: "" } : member;
        if (!acc[type]) acc[type] = [];
        acc[type].push(displayMember);
        return acc;
    }, {});

    // Define the order for displaying team sections (Advisor first - Director NIT Durgapur)
    const typeOrder = ['Advisor', 'Chairperson', 'Faculty', 'Student Council', 'Student Volunteers', 'Mentor'];
    
    // Get ordered types (predefined order first, then any remaining types)
    const orderedTypes = [
        ...typeOrder.filter(type => groupedMembers[type]),
        ...Object.keys(groupedMembers).filter(type => !typeOrder.includes(type))
    ];

    // Handler for filter buttons
    const handleFilterClick = (type) => {
        setSelectedType(type);
    };

    if (loading) {
        return (
            <div className={styles.teamPage}>
                <div className={styles.loadingContainer}>
                    <p>Loading team members...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.teamPage}>
            <h2 className={styles.teamTitle}>
                <div>Meet Our <span style={{
                    background: "var(--primary)",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                }}>Team</span></div>
                <div className={styles.bottomLine}></div>
            </h2>


            {error && <p role="alert">{error}</p>}
            {!error && allMembers.length === 0 && <p>No team members available.</p>}

            {/* Filter buttons */}
            {showFilters && (
                <div className={styles.filterButtons}>
                    {["All", ...orderedTypes].map((type) => (
                        <button
                            key={type}
                            onClick={() => handleFilterClick(type)}
                            className={`${styles.filterButton} ${selectedType === type ? styles.active : ""}`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            )}

            {/* Display team members based on selected type, sorted by designation order */}
            {orderedTypes.map((type) => (
                (selectedType === "All" || selectedType === type) && (
                    <div key={type} className={styles.teamSection}>
                        <h3 className={styles.teamSectionTitle}>
                            <span style={{
                                background: "var(--primary)",
                                WebkitBackgroundClip: "text",
                                color: "transparent",
                            }}>{type}</span>
                        </h3>
                        {getSubsections(groupedMembers[type]).map(group => (
                            <div key={group.key} className={group.title ? styles.subSection : undefined}>
                                {group.title && (
                                    <h4 className={styles.subSectionTitle}>{group.title}</h4>
                                )}
                                <div className={styles.teamGrid}>
                                    {group.members.slice().sort(sortMembers).map(member => (
                                        <TeamCard key={member.id} member={member} />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )
            ))}
        </div>
    );
};

export default Team;
