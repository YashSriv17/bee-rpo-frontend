import React from 'react'
import approvalPendingImg from "../../assets/status/approval_pending.svg";

function DocumentRejectedPage() {
    return (
        <div className="flex flex-row justify-evenly items-center">
            <div className="flex justify-center items-center">
                <img
                    src={approvalPendingImg}
                    alt="Approval Pending"
                    className="w-[90%] max-w-[534px] h-auto object-contain"
                />
            </div>
            <div style={{ flex: "1", maxWidth: "50%" }}>
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "4%",
                    }}
                >
                    <div className='flex '
                        style={{
                            width: "24px",
                            height: "24px",
                            backgroundColor: "#fb923c",
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginRight: "3%",
                        }}
                    >
                        <svg
                            style={{ width: "16px", height: "16px", color: "white" }}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                        >
                            <path
                                fillRule="evenodd"
                                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </div>
                    <span
                        style={{
                            color: "#f97316",
                            fontWeight: "600",
                            fontSize: "1.125rem",
                        }}
                    >
                        Additional Documents Required
                    </span>
                </div>
                <h1
                    style={{
                        fontSize: "1.875rem",
                        fontWeight: "bold",
                        color: "#fb923c",
                        marginBottom: "3%",
                    }}
                >
                    Awaiting Verification by BEE
                </h1>
                <p
                    style={{
                        color: "#6b7280",
                        fontSize: "1.125rem",
                        marginBottom: "4%",
                    }}
                >
                    Your Documents are under Review. You can make the payment once
                    they are Verified.
                </p>
                <div style={{ marginBottom: "4%" }}>
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: "2%",
                        }}
                    >
                        <span style={{ color: "#6b7280" }}>
                            Application Submitted On:
                        </span>
                        {/* <span style={{ color: "#1f2937" }}>
                            {created_at
                                ? new Date(created_at).toLocaleDateString("en-GB")
                                : "N/A"}
                        </span> */}
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: "#6b7280" }}>Last Updated On:</span>
                        {/* <span style={{ color: "#1f2937" }}>
                            {updated_at
                                ? new Date(updated_at).toLocaleDateString("en-GB")
                                : "N/A"}
                        </span> */}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DocumentRejectedPage